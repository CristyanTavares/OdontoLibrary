const PT_COUNTRIES = new Set(['BR', 'PT', 'AO', 'MZ', 'CV', 'GW', 'ST', 'TL']);
const ES_COUNTRIES = new Set([
  'ES', 'MX', 'AR', 'CO', 'CL', 'PE', 'UY', 'PY', 'EC', 'BO',
  'VE', 'CR', 'PA', 'DO', 'GT', 'HN', 'SV', 'NI', 'PR', 'CU', 'GQ'
]);

module.exports = function handler(req, res) {
  const raw = req.headers['x-vercel-ip-country'];
  const country = typeof raw === 'string' && /^[A-Za-z]{2}$/.test(raw.trim())
    ? raw.trim().toUpperCase()
    : null;

  let lang = null;
  if (country) {
    if (PT_COUNTRIES.has(country)) lang = 'pt';
    else if (ES_COUNTRIES.has(country)) lang = 'es';
    else lang = 'en';
  }

  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Vary', 'x-vercel-ip-country');
  res.status(200).json({ country, lang });
};
