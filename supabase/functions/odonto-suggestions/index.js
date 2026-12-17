// OdontoLibrary • sugestões públicas. Nenhuma leitura de contatos é exposta.
const origins = new Set(['https://odontolibrary.com', 'https://www.odontolibrary.com']);
const keys = ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id','src','sck','xcod'];
const uuid = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;
const messages = {
  pt: ['Recebemos seu pedido de aviso', 'Obrigado por escolher a OdontoLibrary. Vamos avisar você quando houver novidades sobre o tema escolhido. Se não fez este pedido, ignore esta mensagem.'],
  es: ['Recibimos tu solicitud de aviso', 'Gracias por elegir OdontoLibrary. Te avisaremos cuando haya novedades sobre el tema elegido. Si no hiciste esta solicitud, ignora este mensaje.'],
  en: ['We received your alert request', 'Thank you for choosing OdontoLibrary. We will email you when there is news about the topic you selected. If you did not make this request, please ignore this message.']
};

async function fingerprint(request, secret) {
  // O gateway acrescenta o endereço de origem. Não armazenamos o IP em texto.
  const forwarded = request.headers.get('x-forwarded-for') || '';
  const ip = forwarded.split(',').at(-1).trim() || request.headers.get('x-real-ip') || 'unknown';
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name:'HMAC', hash:'SHA-256' }, false, ['sign']);
  const digest = await crypto.subtle.sign('HMAC', key, enc.encode('odonto:' + new Date().toISOString().slice(0,10) + ':' + ip));
  return Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2,'0')).join('');
}

async function readBody(request) {
  if (!request.body) return null;
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 8192) { await reader.cancel(); return null; }
      chunks.push(value);
    }
    return JSON.parse(await new Blob(chunks).text());
  } catch { return null; }
}

function fields(data) {
  if (!data || typeof data.topic !== 'string' || typeof data.email !== 'string' || data.website ||
      typeof data.requestId !== 'string' || !uuid.test(data.requestId) ||
      !['pt','es','en'].includes(data.language)) return null;
  const topic = data.topic.trim().replace(/\s+/g,' ');
  const email = data.email.trim().toLowerCase();
  if (!topic || topic.length > 160 || /[\u0000-\u001f]/.test(topic)) return null;
  if (email && (data.consent !== true || email.length > 254 ||
      !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(email) || /[\u0000-\u001f]/.test(email))) return null;
  const attribution = {};
  if (email && data.consent === true && data.interestCode === 'protese-vol-1' &&
      ['basico','completo'].includes(data.attribution?.plan)) attribution.plan = data.attribution.plan;
  for (const k of keys) {
    const v = data.attribution?.[k];
    if (typeof v === 'string' && v.trim() && !v.includes('@')) attribution[k] = v.trim().slice(0,240);
  }
  return {
    request_id: data.requestId, topic, email: email || null, throttle_hash:'', send_receipt:false,
    consent: !!email && data.consent === true, language: data.language, attribution,
    interest_code: typeof data.interestCode === 'string' && /^[a-z0-9-]{1,64}$/.test(data.interestCode) ? data.interestCode : null,
    country: typeof data.country === 'string' && /^[A-Z]{2}$/.test(data.country) ? data.country : null
  };
}

async function receipt(entry, id, env, http, db) {
  const [subject, text] = messages[entry.language];
  let status = 'failed';
  try {
    const r = await http('https://api.resend.com/emails', {
      method:'POST', signal: AbortSignal.timeout(4000),
      headers: { Authorization:'Bearer ' + env('RESEND_API_KEY'), 'Content-Type':'application/json', 'Idempotency-Key':'odonto-' + id },
      body: JSON.stringify({ from:env('RESEND_FROM'), to:[entry.email], subject, text })
    });
    if (r.ok) status = 'sent';
  } catch { /* A sugestão já foi gravada. */ }
  try {
    const saved = await db('odonto_suggestions?id=eq.' + id, { receipt_status:status }, 'PATCH');
    if (!saved.ok) console.warn('receipt_status_unavailable');
  } catch { console.warn('receipt_status_unavailable'); }
}

export async function handle(request, env, http = fetch) {
  const origin = request.headers.get('origin');
  const allowed = origins.has(origin);
  const headers = {
    'Vary':'Origin', 'Cache-Control':'no-store',
    'Access-Control-Allow-Methods':'POST, OPTIONS',
    'Access-Control-Allow-Headers':'content-type',
    ...(allowed ? { 'Access-Control-Allow-Origin':origin } : {})
  };
  const reply = (status, error = '') => Response.json(error ? { ok:false, error } : { ok:true }, {status,headers});
  if (!allowed) return reply(403,'origin');
  if (request.method === 'OPTIONS') return new Response(null, {status:204,headers});
  if (request.method !== 'POST') return reply(405,'method');
  if (!/^application\/json(?:;|$)/i.test(request.headers.get('content-type') || '')) return reply(415,'format');
  const entry = fields(await readBody(request));
  if (!entry) return reply(400,'invalid');
  try {
    const url = env('SUPABASE_URL');
    const secret = JSON.parse(env('SUPABASE_SECRET_KEYS') || '{}').default || env('SUPABASE_SERVICE_ROLE_KEY');
    if (!secret || !url) return reply(503,'configuration');
    const db = (path, body, method = 'POST') => http(url + '/rest/v1/' + path, {
      method, signal: AbortSignal.timeout(6000),
      headers: { apikey:secret, 'Content-Type':'application/json',
        ...(secret.startsWith('sb_secret_') ? {} : { Authorization:'Bearer ' + secret }) },
      body: JSON.stringify(body)
    });
    entry.throttle_hash = await fingerprint(request,secret);
    entry.send_receipt = Boolean(entry.email && env('RESEND_API_KEY') && env('RESEND_FROM'));
    const result = await db('rpc/odonto_register_suggestion', { entry });
    if (!result.ok) { console.warn('suggestion_db_status',result.status); return reply(503,'unavailable'); }
    const id = await result.json();
    if (id === 'limited') return reply(429,'limited');
    if (id !== 'duplicate' && !uuid.test(id)) return reply(503,'unavailable');
    if (id !== 'duplicate' && entry.send_receipt) await receipt(entry,id,env,http,db);
    return reply(200);
  } catch { return reply(503,'unavailable'); }
}

if (typeof Deno !== 'undefined') {
  Deno.serve(request => handle(request, name => Deno.env.get(name)));
}
