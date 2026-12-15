// Ordem dos idiomas em cada tupla: português, espanhol e inglês [pt, es, en].
// Arquivo central de configuração editorial, especialidades, infoprodutos, perfis, roadmap e FAQ.
const languages = ['pt', 'es', 'en'];

const siteConfig = {
  utmSource: 'odontolibrary',
  utmMedium: 'site',
  // Quando as LPs estiverem conectadas via rewrites no vercel.json (com barra final '/'),
  // basta preencher o lpUrl de cada produto abaixo (ex.: '/endodontia/' ou 'https://sua-lp.vercel.app/').
  bundleUrl: '',              // Em construção — quando pronto, preencha com a URL da oferta do Combo Completo
  bundleStatus: 'building',   // 'building' exibe selo e comentário "Em construção"
  suggestionEndpoint: 'https://byacldrpqyjkhbehkdhg.supabase.co/functions/v1/odonto-suggestions',
  metaPixelId: '',            // Opcional: Pixel institucional do Hub (o Hub NUNCA dispara InitiateCheckout; só PageView/ViewContent)
  utmifyScriptUrl: '',        // Opcional: ex. 'https://cdn.utmify.com.br/scripts/utms/latest.js'
  links: {
    contact: '',              // Ex.: 'mailto:contato@odontolibrary.com'
    instagram: '',            // Ex.: 'https://instagram.com/odontolibrary'
    terms: '',                // Ex.: '/termos'
    privacy: ''               // Ex.: '/privacidade'
  }
};

const copy = {
  greeting: ['Que bom te ver!', '¡Qué gusto verte!', 'Great to see you!'],
  brand: ['OdontoLibrary · Rever abertura', 'OdontoLibrary · Repetir inicio', 'OdontoLibrary · Replay welcome'],
  brandHome: ['OdontoLibrary · Início', 'OdontoLibrary · Inicio', 'OdontoLibrary · Home'],
  main: ['Principal', 'Principal', 'Main'],
  home: ['Início', 'Inicio', 'Home'],
  catalog: ['Acervo', 'Biblioteca', 'Library'],
  areas: ['Especialidades', 'Especialidades', 'Specialties'],
  releases: ['Lançamentos', 'Lanzamientos', 'Releases'],
  profilesNav: ['Seu momento', 'Tu momento', 'Your stage'],
  upcomingNav: ['Próximos', 'Próximos', 'Upcoming'],
  faqNav: ['FAQ', 'FAQ', 'FAQ'],
  fullAccessNav: ['Combo completo', 'Combo completo', 'Full bundle'],
  about: ['Sobre', 'Acerca de', 'About'],
  language: ['Idioma', 'Idioma', 'Language'],
  saved: ['Meus livros', 'Mis libros', 'My books'],
  tag: ['Editora visual de odontologia', 'Editorial visual de odontología', 'Visual dental publishing'],
  title1: ['O que vamos', '¿Qué vamos', 'What shall we'],
  title2: ['estudar hoje?', 'a estudiar hoy?', 'study today?'],
  subtitle: [
    'Atlas e guias ilustrados por especialidade para estudar anatomia, técnica e conduta clínica com clareza.',
    'Atlas y guías ilustradas por especialidad para estudiar anatomía, técnica y conducta clínica con claridad.',
    'Illustrated atlases and guides by specialty to master anatomy, technique, and clinical decisions with clarity.'
  ],
  art: ['Molar sobre um atlas ilustrado aberto', 'Molar sobre un atlas ilustrado abierto', 'Molar above an open illustrated atlas'],
  explore: ['Explorar acervo', 'Explorar biblioteca', 'Browse library'],
  seeReleases: ['Ver últimos lançamentos', 'Ver últimos lanzamientos', 'See latest releases'],
  all: ['Ver todas', 'Ver todas', 'View all'],
  knowOffer: ['Conhecer oferta', 'Conocer oferta', 'View offer'],
  knowFullOffer: ['Conhecer oferta completa', 'Conocer oferta completa', 'View full offer'],
  seeSpecialtyMaterials: ['Ver materiais da especialidade', 'Ver materiales de la especialidad', 'View specialty titles'],
  seeAllInArea: ['Ver toda a especialidade', 'Ver toda la especialidad', 'See full specialty'],
  notifyMe: ['Avise-me no lançamento', 'Avísame en el lanzamiento', 'Notify me at launch'],
  comingSoon: ['Em breve', 'Próximamente', 'Coming soon'],
  underConstruction: ['Em construção', 'En construcción', 'Under construction'],
  comboBuildingNote: [
    'Em construção — em breve você poderá reunir todos os volumes da OdontoLibrary em um único acesso com condição especial.',
    'En construcción — pronto podrás reunir todos los volúmenes de OdontoLibrary en un único acceso con condición especial.',
    'Under construction — soon you will be able to bundle every OdontoLibrary volume into a single access pass.'
  ],
  comboBuildingCta: ['Em construção · Quero ser avisado', 'En construcción · Quiero aviso', 'Under construction · Notify me'],
  start1: ['Por onde', '¿Por dónde', 'Where to'],
  start2: ['começar?', 'empezar?', 'start?'],
  help: ['Escolher meu atlas', 'Elegir mi atlas', 'Pick my atlas'],
  skip: ['Ir ao conteúdo', 'Ir al contenido', 'Skip to content'],
  replay: ['Rever abertura', 'Repetir inicio', 'Replay welcome'],
  search: ['Buscar no acervo', 'Buscar en la biblioteca', 'Search library'],
  searchPlaceholder: [
    'Busque por especialidade, volume ou tema (ex.: Trauma, Endodontia, Vol. 2...)',
    'Busca por especialidad, volumen o tema (ej.: Trauma, Endodoncia, Vol. 2...)',
    'Search by specialty, volume, or topic (e.g. Trauma, Endodontics, Vol. 2...)'
  ],
  close: ['Fechar', 'Cerrar', 'Close'],
  back: ['Voltar', 'Volver', 'Back'],
  save: ['Salvar', 'Guardar', 'Save'],
  remove: ['Remover dos meus livros', 'Quitar de mis libros', 'Remove from my books'],
  added: ['Salvo', 'Guardado', 'Saved'],
  inBrowser: ['Sua seleção fica salva neste navegador.', 'Tu selección se guarda en este navegador.', 'Your selection is saved in this browser.'],
  inMemory: ['Seu navegador permite salvar apenas nesta sessão.', 'Tu navegador solo permite guardar durante esta sesión.', 'Your browser can only save books for this session.'],
  empty: ['Toque no marcador de qualquer volume para guardá-lo na sua estante.', 'Pulsa el marcador de cualquier volumen para guardarlo en tu estantería.', 'Tap the bookmark on any volume to keep it on your shelf.'],
  noMatches: ['Nenhum resultado encontrado. Tente outro termo ou explore as especialidades.', 'Sin resultados. Prueba otro término o explora las especialidades.', 'No results found. Try another keyword or browse specialties.'],
  description: [
    'A OdontoLibrary é uma editora digital dedicada a atlas visuais e guias clínicos ilustrados de odontologia. Escolha sua especialidade, compare os volumes e acesse a página completa de cada obra.',
    'OdontoLibrary es una editorial digital dedicada a atlas visuales y guías clínicas ilustradas de odontología. Elige tu especialidad, compara los volúmenes y accede a la página completa de cada obra.',
    'OdontoLibrary is a digital publisher dedicated to visual dental atlases and illustrated clinical guides. Pick your specialty, compare volumes, and open each edition’s complete page.'
  ],
  studentArea: ['Área do usuário', 'Área de usuario', 'My account'],
  areaBuilding: ['Em construção', 'En construcción', 'Under construction'],
  areaHelp: [
    'Estamos preparando sua área do usuário. Se já comprou, consulte o e-mail de acesso enviado pela Wiapy ou pela Hotmart, conforme a plataforma da compra.',
    'Estamos preparando tu área de usuario. Si ya compraste, consulta el correo de acceso que te envió Wiapy o Hotmart, según la plataforma de compra.',
    'Your account area is under construction. If you already purchased a title, check the access email from the platform you used, Wiapy or Hotmart.'
  ],
  savedHere: ['Favoritos neste navegador', 'Favoritos en este navegador', 'Bookmarks in this browser'],
  offerPendingNotice: [
    'A página oficial desta oferta está sendo finalizada. Você pode explorar os detalhes da especialidade ou deixar seu e-mail para ser avisado.',
    'La página oficial de esta oferta se está preparando. Puedes explorar la especialidad o dejar tu correo para recibir aviso.',
    'This edition’s dedicated offer page is being finalized. Explore the specialty details or leave your email to get notified.'
  ],
  linkSoonNotice: [
    'Este link institucional pode ser configurado em siteConfig.links no arquivo content.js.',
    'Este enlace institucional puede configurarse en siteConfig.links dentro de content.js.',
    'This institutional link can be configured in siteConfig.links inside content.js.'
  ],
  releasesTag: ['Destaques do acervo', 'Destacados del catálogo', 'Catalog highlights'],
  releasesTitle: ['Últimos lançamentos', 'Últimos lanzamientos', 'Latest releases'],
  carouselLabel: ['Carrossel de últimos lançamentos', 'Carrusel de últimos lanzamientos', 'Latest releases carousel'],
  prevSlide: ['Lançamento anterior', 'Lanzamiento anterior', 'Previous release'],
  nextSlide: ['Próximo lançamento', 'Siguiente lanzamiento', 'Next release'],
  goToSlide: ['Ir para o lançamento', 'Ir al lanzamiento', 'Go to release'],
  benefitsTag: ['Padrão editorial OdontoLibrary', 'Estándar editorial OdontoLibrary', 'OdontoLibrary editorial standard'],
  benefitsTitle: ['Por que estudar com nossos atlas visuais', 'Por qué estudiar con nuestros atlas visuales', 'Why study with our visual atlases'],
  benefitsLead: [
    'Cada obra é diagramada para transformar temas densos em referência visual limpa, memorável e pronta para a rotina clínica.',
    'Cada obra está diagramada para transformar temas densos en una referencia visual limpia, memorable y lista para la rutina clínica.',
    'Every volume is designed to turn dense topics into crisp, memorable visual references ready for clinical practice.'
  ],
  benefit1Title: ['Pranchas de alta clareza', 'Láminas de alta claridad', 'High-clarity plates'],
  benefit1Desc: [
    'Ilustrações anatômicas e sequências operatórias organizadas para enxergar cada estrutura sem paredes de texto.',
    'Ilustraciones anatómicas y secuencias operatorias organizadas para ver cada estructura sin muros de texto.',
    'Anatomical illustrations and procedural workflows built to clarify every landmark without endless walls of text.'
  ],
  benefit2Title: ['Consulta em segundos', 'Consulta en segundos', 'Reference in seconds'],
  benefit2Desc: [
    'Módulos objetivos, mapas visuais e guias de bancada para revisar antes da prova, do plantão ou do atendimento.',
    'Módulos objetivos, mapas visuales y guías rápidas para repasar antes del examen, la guardia o la clínica.',
    'Focused modules, visual maps, and chairside guides built for rapid checks before exams, shifts, or clinic.'
  ],
  benefit3Title: ['Coleções por volume', 'Colecciones por volumen', 'Structured by volume'],
  benefit3Desc: [
    'Especialidades estruturadas em volumes progressivos — do fundamento ambulatorial às cirurgias e casos avançados.',
    'Especialidades estructuradas en volúmenes progresivos — desde los fundamentos ambulatorios hasta cirugía avanzada.',
    'Specialties structured into progressive volumes — from outpatient fundamentals to advanced surgical management.'
  ],
  benefit4Title: ['Leitura em qualquer tela', 'Lectura en cualquier pantalla', 'Comfortable on any screen'],
  benefit4Desc: [
    'PDFs em alta resolução pensados para tablet, celular e computador, com nitidez total ao dar zoom.',
    'PDFs en alta resolución pensados para tableta, móvil y ordenador, con nitidez total al hacer zoom.',
    'High-resolution digital editions built for tablet, phone, and desktop with sharp detail at every zoom level.'
  ],
  // Seletor Rápido por Perfil (substitui Trilhas)
  profilesTag: ['Recomendação inteligente', 'Recomendación inteligente', 'Smart recommendation'],
  profilesTitle: ['Encontre o atlas certo para o seu momento', 'Encuentra el atlas ideal para tu momento', 'Find the right atlas for your stage'],
  profilesLead: [
    'Selecione o perfil mais próximo da sua rotina hoje para ver exatamente quais volumes fazem mais diferença agora.',
    'Selecciona el perfil más cercano a tu rutina actual para ver exactamente qué volúmenes te aportan más hoy.',
    'Select the profile closest to your current routine to see exactly which volumes will help you most right now.'
  ],
  profilesTablistLabel: ['Perfis de estudo e atuação', 'Perfiles de estudio y práctica', 'Study and practice profiles'],
  profileRecommendedLabel: ['Volumes recomendados para este perfil', 'Volúmenes recomendados para este perfil', 'Recommended volumes for this profile'],
  // Próximos lançamentos + Sugestão
  upcomingTag: ['Roadmap editorial', 'Hoja de ruta editorial', 'Editorial roadmap'],
  upcomingTitle: ['Próximas especialidades', 'Próximas especialidades', 'Upcoming specialties'],
  upcomingLead: [
    'Novas especialidades ilustradas e novos volumes já estão em produção para expandir o acervo da OdontoLibrary.',
    'Nuevas especialidades ilustradas y nuevos volúmenes ya están en producción para ampliar el catálogo de OdontoLibrary.',
    'New illustrated specialties and volumes are already in production to expand the OdontoLibrary catalog.'
  ],
  inProduction: ['Em produção', 'En producción', 'In production'],
  suggestTitle: ['Sugira o próximo lançamento', 'Sugiere el próximo lanzamiento', 'Suggest the next release'],
  suggestLead: [
    'Toque em um tema abaixo ou escreva a especialidade que mais ajudaria seus estudos agora — ou deixe seu e-mail para ser avisado.',
    'Pulsa un tema abajo o escribe la especialidad que más ayudaría a tus estudios — o deja tu correo para recibir aviso.',
    'Tap a quick topic below or write the specialty that would help you most — or leave your email for launch alerts.'
  ],
  suggestTopicLabel: ['Especialidade, volume ou tema desejado', 'Especialidad, volumen o tema deseado', 'Desired specialty, volume, or topic'],
  suggestTopicPlaceholder: ['Ex.: Bucomaxilo Vol. 3, Dentística, Periodontia...', 'Ej.: Maxilofacial Vol. 3, Operatoria, Periodoncia...', 'e.g. OMFS Vol. 3, Operative Dentistry, Periodontics...'],
  suggestEmailLabel: ['E-mail para ser avisado (opcional)', 'Correo para recibir aviso (opcional)', 'Email for launch alerts (optional)'],
  suggestEmailPlaceholder: ['voce@exemplo.com', 'tu@ejemplo.com', 'you@example.com'],
  suggestSubmit: ['Enviar sugestão', 'Enviar sugerencia', 'Send suggestion'],
  suggestSending: ['Enviando...', 'Enviando...', 'Sending...'],
  suggestErrorEmpty: [
    'Escolha um tema ou escreva a especialidade que gostaria de sugerir.',
    'Elige un tema o escribe la especialidad que te gustaría sugerir.',
    'Pick a topic or write the specialty you would like to suggest.'
  ],
  suggestErrorEmail: [
    'Informe um e-mail válido ou deixe este campo em branco.',
    'Introduce un correo válido o deja este campo en blanco.',
    'Enter a valid email address or leave this field blank.'
  ],
  suggestConsent: [
    'Quero receber por e-mail a confirmação e o aviso de lançamento deste tema.',
    'Quiero recibir por correo la confirmación y el aviso de lanzamiento de este tema.',
    'Email me a confirmation and a release alert for this topic.'
  ],
  suggestConsentRequired: [
    'Marque a opção de aviso ou apague o e-mail para enviar só a sugestão.',
    'Activa el aviso o borra el correo para enviar solo la sugerencia.',
    'Select the alert option or clear your email to send just the suggestion.'
  ],
  suggestSuccess: ['Sugestão recebida. Obrigado por participar!', 'Recibimos tu sugerencia. ¡Gracias por participar!', 'Thank you for your suggestion!'],
  suggestAlertSuccess: [
    'Pedido registrado. Você está na lista de avisos deste tema.',
    'Solicitud registrada. Estás en la lista de avisos de este tema.',
    'Your request is saved. You’re on the alert list for this topic.'
  ],
  suggestErrorRemote: [
    'Não foi possível confirmar o envio. Confira sua conexão e tente novamente.',
    'No pudimos confirmar el envío. Comprueba tu conexión e inténtalo de nuevo.',
    'We couldn’t confirm your submission. Check your connection and try again.'
  ],
  suggestLimited: ['Muitos envios. Tente novamente em 10 minutos.', 'Demasiados envíos. Vuelve a intentarlo en 10 minutos.', 'Too many submissions. Try again in 10 minutes.'],
  suggestPrivacy: [
    'Use este espaço só para temas de estudo. Não inclua dados de pacientes.',
    'Sugiere solo temas de estudio. No incluyas datos de pacientes.',
    'Only suggest study topics. Please leave out patient information.'
  ],
  // Acesso / Combo
  offerTag: ['Formatos de acesso', 'Formatos de acceso', 'Access formats'],
  offerTitle: ['Escolha como montar sua biblioteca', 'Elige cómo armar tu biblioteca', 'Choose how to build your library'],
  offerLead: [
    'Comece hoje pelos volumes da especialidade que você precisa — enquanto preparamos o acesso unificado da coleção completa.',
    'Empieza hoy por los volúmenes de la especialidad que necesitas — mientras preparamos el acceso unificado de la colección completa.',
    'Start today with the specialty volumes you need most — while we prepare the unified full-collection pass.'
  ],
  singleBadge: ['Disponível agora', 'Disponible ahora', 'Available now'],
  singleTitle: ['Por especialidade ou volume', 'Por especialidad o volumen', 'By specialty or volume'],
  singleDesc: [
    'Navegue por especialidade, compare os volumes disponíveis e acesse a página completa de cada obra com amostras e bônus.',
    'Navega por especialidad, compara los volúmenes disponibles y accede a la página completa de cada obra con muestras y bonos.',
    'Browse by specialty, compare available volumes, and visit each edition’s full page with samples and companion guides.'
  ],
  singleP1: ['Escolha exatamente o volume da área que está estudando ou atendendo', 'Elige exactamente el volumen del área que estás estudiando o atendiendo', 'Pick the exact volume for the subject or clinic you are focused on'],
  singleP2: ['Cada página de oferta traz preview completo de páginas e guias inclusos', 'Cada página de oferta incluye vista previa completa de páginas y guías', 'Every offer page includes full page previews and companion guides'],
  singleP3: ['Acesso digital imediato para celular, tablet e computador', 'Acceso digital inmediato para móvil, tableta y ordenador', 'Instant digital access across phone, tablet, and desktop'],
  singleCta: ['Explorar todas as especialidades', 'Explorar todas las especialidades', 'Browse all specialties'],
  comboBadge: ['Acervo completo', 'Biblioteca completa', 'Full library'],
  comboTitle: ['Combo OdontoLibrary', 'Combo OdontoLibrary', 'OdontoLibrary Full Bundle'],
  comboDesc: [
    'Estamos preparando uma seleção de volumes de diferentes especialidades em um só combo.',
    'Reunirá todas las especialidades y volúmenes de OdontoLibrary en un único acceso especial.',
    'Will bring together every OdontoLibrary specialty and volume under one special access pass.'
  ],
  comboP1: ['Incluirá Bucomaxilofacial, Odontopediatria, Endodontia e Prótese', 'Incluirá Maxilofacial, Odontopediatría, Endodoncia y Prótesis', 'Will include OMFS, Pediatric Dentistry, Endodontics, and Prosthodontics'],
  comboP2: ['Acesso unificado para consulta rápida em todas as disciplinas', 'Acceso unificado para consulta rápida en todas las asignaturas', 'Unified access for rapid reference across every discipline'],
  comboP3: ['Condição exclusiva de lançamento para quem entrar na lista', 'Condición exclusiva de lanzamiento para quienes se registren', 'Exclusive launch offer for early subscribers'],
  // FAQ
  faqTag: ['Dúvidas comuns', 'Dudas frecuentes', 'Common questions'],
  faqTitle: ['Perguntas frequentes', 'Preguntas frecuentes', 'Frequently asked questions'],
  faqLead: [
    'Como funciona a navegação pelo acervo, acesso aos volumes, idiomas e dispositivos compatíveis.',
    'Cómo funciona la navegación del catálogo, acceso a los volúmenes, idiomas y dispositivos compatibles.',
    'How browsing works, how digital volumes are delivered, supported languages, and devices.'
  ],
  // Página /especialidades
  catalogPageTitle: ['Todas as especialidades', 'Todas las especialidades', 'All specialties'],
  catalogPageEyebrow: ['Acervo OdontoLibrary', 'Catálogo OdontoLibrary', 'OdontoLibrary catalog'],
  catalogPageLead: [
    'Escolha uma especialidade abaixo para ver todos os volumes, edições ilustradas e guias práticos disponíveis nessa área.',
    'Elige una especialidad abajo para ver todos los volúmenes, ediciones ilustradas y guías prácticas disponibles en esa área.',
    'Choose a specialty below to explore every volume, illustrated atlas, and practical guide in that field.'
  ],
  filterAll: ['Todas', 'Todas', 'All'],
  filterAvailable: ['Disponíveis', 'Disponibles', 'Available'],
  filterUpcoming: ['Em breve', 'Próximamente', 'Coming soon'],
  activeAreasTitle: ['Especialidades disponíveis', 'Especialidades disponibles', 'Available specialties'],
  upcomingAreasTitle: ['Em produção na editora', 'En producción editorial', 'In editorial production'],
  matchingProductsTitle: ['Volumes encontrados na busca', 'Volúmenes encontrados en la búsqueda', 'Matching volumes'],
  // Página /especialidades/:slug
  breadcrumbHome: ['Início', 'Inicio', 'Home'],
  breadcrumbSpecialties: ['Especialidades', 'Especialidades', 'Specialties'],
  progressionTitle: ['Progressão da coleção', 'Progresión de la colección', 'Collection progression'],
  progressionLead: [
    'Cada volume aprofunda um nível clínico diferente — clique para ir direto à ficha da edição.',
    'Cada volumen profundiza un nivel clínico diferente — pulsa para ir directo a la ficha de la edición.',
    'Each volume covers a distinct clinical stage — jump straight to any edition below.'
  ],
  idealForLabel: ['Indicado para', 'Indicado para', 'Best suited for'],
  insideLabel: ['O que você domina neste volume', 'Qué dominas en este volumen', 'What you master in this volume'],
  languagesLabel: ['Idiomas da obra', 'Idiomas de la obra', 'Edition languages'],
  otherSpecialtiesTitle: ['Explore outras especialidades', 'Explora otras especialidades', 'Explore other specialties'],
  otherSpecialtiesLead: [
    'Continue navegando pelo catálogo visual da OdontoLibrary.',
    'Sigue explorando el catálogo visual de OdontoLibrary.',
    'Continue exploring the OdontoLibrary visual catalog.'
  ],
  specialtyNotFoundTitle: ['Especialidade não encontrada', 'Especialidad no encontrada', 'Specialty not found'],
  specialtyNotFoundLead: [
    'Não encontramos essa área no acervo. Veja todas as especialidades disponíveis.',
    'No encontramos esa área en el catálogo. Consulta todas las especialidades disponibles.',
    'We could not find that specialty. Browse all available areas below.'
  ],
  editionLanguageNotice: [
    'Obra disponível em',
    'Obra disponible en',
    'Edition available in'
  ],
  // Rodapé
  footerPurpose: [
    'Editora digital de atlas visuais e guias clínicos ilustrados de odontologia, feitos para estudo claro e consulta rápida.',
    'Editorial digital de atlas visuales y guías clínicas ilustradas de odontología, creadas para estudio claro y consulta rápida.',
    'Digital publisher of visual dental atlases and illustrated clinical guides crafted for clear study and rapid reference.'
  ],
  footerNavTitle: ['Navegação', 'Navegación', 'Navigation'],
  footerAccessTitle: ['Acesso e idioma', 'Acceso e idioma', 'Access & language'],
  footerContact: ['Contato', 'Contacto', 'Contact'],
  footerInstagram: ['Instagram', 'Instagram', 'Instagram'],
  footerTerms: ['Termos', 'Términos', 'Terms'],
  footerPrivacy: ['Privacidade', 'Privacidad', 'Privacy'],
  footerCopyright: [
    '© 2026 OdontoLibrary. Todos os direitos reservados.',
    '© 2026 OdontoLibrary. Todos los derechos reservados.',
    '© 2026 OdontoLibrary. All rights reserved.'
  ]
};

// Especialidades (Camada 2 -> Camada 3: /especialidades/:slug)
const specialties = [
  {
    id: 'bucomaxilofacial',
    slug: 'bucomaxilofacial',
    theme: 'cirurgia',
    artImage: '/assets/art/especialidades/cirurgia.webp',
    name: ['Bucomaxilofacial', 'Cirugía Maxilofacial', 'Oral & Maxillofacial Surgery'],
    shortName: ['Bucomaxilo', 'Maxilofacial', 'OMFS'],
    tagline: [
      'Da cirurgia ambulatorial ao trauma hospitalar e reconstrução avançada.',
      'De la cirugía ambulatoria al trauma hospitalario y reconstrucción avanzada.',
      'From outpatient surgery to facial trauma and advanced reconstruction.'
    ],
    description: [
      'A coleção mais completa de Cirurgia e Traumatologia Bucomaxilofacial em formato visual: estruturada em volumes progressivos que acompanham o estudante da graduação à residência e à prática hospitalar.',
      'La colección visual más completa de Cirugía y Traumatología Maxilofacial: estructurada en volúmenes progresivos desde el pregrado hasta la residencia y la práctica hospitalaria.',
      'Our most comprehensive visual Oral & Maxillofacial Surgery series: structured across progressive volumes guiding you from dental school through residency and hospital practice.'
    ],
    stats: [
      ['Da graduação à residência', 'Del pregrado a la residencia', 'From school to residency'],
      ['500+ páginas ilustradas', '500+ páginas ilustradas', '500+ illustrated pages'],
      ['340+ pranchas clínicas', '340+ láminas clínicas', '340+ clinical plates']
    ],
    terms: 'ctbmf cirurgia bucomaxilofacial buco maxilo mandibula cranio trauma ortognatica atm exodontia sisos'
  },
  {
    id: 'odontopediatria',
    slug: 'odontopediatria',
    theme: 'odontopediatria',
    artImage: '/assets/art/especialidades/odontopediatria.webp',
    name: ['Odontopediatria', 'Odontopediatría', 'Pediatric Dentistry'],
    shortName: ['Odontopediatria', 'Odontopediatría', 'Pediatric'],
    tagline: [
      'Anatomia decídua, manejo infantil e protocolos pediátricos de bancada.',
      'Anatomía temporal, manejo infantil y protocolos pediátricos prácticos.',
      'Primary tooth anatomy, behavior guidance, and chairside pediatric protocols.'
    ],
    description: [
      'Materiais ilustrados dedicados ao atendimento infantil seguro: diferenças morfológicas reais dos dentes decíduos, terapia pulpar, manejo comportamental e guias práticos para o consultório.',
      'Materiales ilustrados dedicados a la atención infantil segura: diferencias morfológicas reales de los dientes temporales, terapia pulpar, manejo conductual y guías de consulta.',
      'Illustrated volumes dedicated to confident pediatric care: primary tooth morphology, pulp therapy, child communication playbooks, and chairside clinic protocols.'
    ],
    stats: [
      ['199 páginas no atlas', '199 páginas en el atlas', '199 atlas pages'],
      ['9 módulos ilustrados', '9 módulos ilustrados', '9 illustrated modules'],
      ['+ 3 guias práticos', '+ 3 guías prácticas', '+ 3 practical guides']
    ],
    terms: 'odontopediatria pediatria crianca infantil deciduo dente de leite rizolise pulpotomia pedodontia'
  },
  {
    id: 'endodontia',
    slug: 'endodontia',
    theme: 'endodontia',
    artImage: '/assets/art/especialidades/endodontia.webp',
    name: ['Endodontia', 'Endodoncia', 'Endodontics'],
    shortName: ['Endodontia', 'Endodoncia', 'Endodontics'],
    tagline: [
      'Anatomia interna, canais radiculares, instrumentação e prevenção de erros.',
      'Anatomía interna, conductos radiculares, instrumentación y prevención de errores.',
      'Internal anatomy, root canals, instrumentation, and procedural error prevention.'
    ],
    description: [
      'Pranchas visuais de alta nitidez para visualizar câmara pulpar, acessos, odontometria, irrigação, obturação e resolução de acidentes clínicos sem depender de blocos intermináveis de texto.',
      'Láminas visuales de alta nitidez para dominar cámara pulpar, accesos, odontometría, irrigación, obturación y manejo de accidentes clínicos sin bloques interminables de texto.',
      'Crisp visual plates to master pulp chamber anatomy, access cavities, working length, irrigation, obturation, and complication management without dense walls of text.'
    ],
    stats: [
      ['+120 pranchas visuais', '+120 láminas visuales', '120+ visual plates'],
      ['+ 3 bônus clínicos', '+ 3 bonos clínicos', '+ 3 clinical bonuses'],
      ['PT · ES · EN', 'PT · ES · EN', 'PT · ES · EN']
    ],
    terms: 'endodontia canal polpa radicular dentina lima obturacao acesso irrigacao endo root canal'
  },
  {
    id: 'protese',
    slug: 'protese',
    theme: 'protese',
    artImage: '/assets/art/especialidades/protese.webp',
    name: ['Prótese sobre Implantes', 'Prótesis sobre Implantes', 'Implant Prosthodontics'],
    shortName: ['Prótese', 'Prótesis', 'Prosthodontics'],
    tagline: [
      'Mapas visuais, componentes protéticos e prevenção de complicações.',
      'Mapas visuales, listas de revisión, componentes y prevención de complicaciones.',
      'Visual maps, prosthetic components, and complication prevention.'
    ],
    description: [
      'Referência visual objetiva para reabilitação implantossuportada: seleção de pilares e componentes, moldagem, oclusão, revisão passo a passo e diagnóstico de erros protéticos.',
      'Referencia visual objetiva para rehabilitación implantosoportada: selección de pilares y componentes, toma de impresiones, oclusión, listas de revisión y diagnóstico de errores.',
      'Focused visual reference for implant-supported rehabilitation: abutment selection, impression workflows, occlusion, step-by-step checklists, and troubleshooting prosthetic errors.'
    ],
    stats: [
      ['+120 mapas visuais', '35 listas · +120 mapas', '120+ visual maps'],
      ['+ 3 guias bônus', '+ guías prácticas', '+ 3 bonus guides'],
      ['PT-BR · ES', 'PT-BR · ES', 'PT-BR · ES']
    ],
    terms: 'protese implante reabilitacao coroa pilar componente oclusao moldagem implant prosthodontics'
  }
];

// Infoprodutos / Volumes (Camada 3 -> LP da Oferta)
// Para conectar cada produto à sua LP via proxy no mesmo domínio (ex.: '/endodontia/'),
// configure o rewrite correspondente no vercel.json e preencha lpUrl abaixo.
const products = [
  {
    id: 'buco-vol-2',
    specialtyId: 'bucomaxilofacial',
    theme: 'cirurgia',
    volume: 2,
    status: 'available',
    featured: true,
    releaseOrder: 1, // #1 no Carrossel de Últimos Lançamentos
    coverImage: '/assets/capas/buco-vol2-3d.webp',
    coverStyle: '3d',
    spreads: ['/assets/amostras/buco-vol2-1.webp', '/assets/amostras/buco-vol2-2.webp'],
    languagesAvailable: ['PT-BR'],
    lpUrl: {
      pt: '', // Ex.: '/bucomaxilo-vol2/' ou URL pública da LP do Vol. 2 (Fase 2)
      es: '',
      en: ''
    },
    volumeLabel: ['Volume 02', 'Volumen 02', 'Volume 02'],
    releaseBadge: ['Último lançamento', 'Último lanzamiento', 'Latest release'],
    stageLabel: ['Trauma, Acessos & Hospitalar', 'Trauma, Accesos y Hospitalario', 'Trauma, Approaches & Hospital'],
    name: [
      'Atlas Visual de Cirurgia e Traumatologia Bucomaxilofacial · Vol. 2',
      'Atlas Visual de Cirugía y Traumatología Maxilofacial · Vol. 2',
      'Visual Atlas of Oral & Maxillofacial Surgery · Vol. 2'
    ],
    subtitle: [
      'Trauma Facial, Acessos Cirúrgicos e Patologia / Infecções Hospitalares',
      'Trauma Facial, Accesos Quirúrgicos y Patología / Infecciones Hospitalarias',
      'Facial Trauma, Surgical Approaches, and Hospital Pathology & Infections'
    ],
    pitch: [
      'O volume avançado de CTBMF para dominar fraturas faciais, acessos cirúrgicos passo a passo e infecções graves em ambiente hospitalar.',
      'El volumen avanzado de cirugía maxilofacial para dominar fracturas faciales, accesos quirúrgicos paso a paso e infecciones hospitalarias.',
      'The advanced OMFS volume built to master facial fractures, step-by-step surgical approaches, and severe hospital infections.'
    ],
    idealFor: [
      'Residentes em CTBMF, plantonistas de pronto-socorro e cirurgiões que atuam em trauma e ambiente hospitalar.',
      'Residentes de cirugía maxilofacial, profesionales de guardia y cirujanos enfocados en trauma hospitalario.',
      'OMFS residents, on-call clinicians, and surgeons managing facial trauma and hospital cases.'
    ],
    comparisonNote: [
      'Continuação natural do Vol. 1 com foco 100% em trauma, acessos e conduta hospitalar — também pode ser adquirido de forma independente.',
      'Continuación natural del Vol. 1 con foco 100% en trauma, accesos y manejo hospitalario — también puede adquirirse de forma independiente.',
      'Natural continuation of Vol. 1 focused on trauma, surgical approaches, and hospital care — can also be studied independently.'
    ],
    specs: [
      ['253 páginas', '253 páginas', '253 pages'],
      ['10 módulos', '10 módulos', '10 modules'],
      ['120 pranchas clínicas', '120 láminas clínicas', '120 clinical plates'],
      ['PDF alta resolução', 'PDF alta resolución', 'High-res PDF']
    ],
    highlights: [
      ['Fraturas de mandíbula, zigoma, órbita, NOE e terço médio facial', 'Fracturas de mandíbula, cigoma, órbita, NOE y tercio medio facial', 'Mandible, zygoma, orbital, NOE, and midface fractures'],
      ['Acessos cirúrgicos ilustrados camada por camada com zonas de risco neural', 'Accesos quirúrgicos ilustrados capa por capa con zonas de riesgo neural', 'Layer-by-layer surgical approaches with neural danger zones'],
      ['Infecções odontogênicas profundas, espaços fasciais e conduta hospitalar', 'Infecciones odontogénicas profundas, espacios fasciales y manejo hospitalario', 'Deep odontogenic infections, fascial spaces, and hospital protocols']
    ],
    terms: 'bucomaxilo buco vol 2 volume 2 trauma fratura mandibula orbita zigoma acessos cirurgicos infeccoes hospitalar residencia ctbmf'
  },
  {
    id: 'odontopediatria-vol-1',
    specialtyId: 'odontopediatria',
    theme: 'odontopediatria',
    volume: 1,
    status: 'available',
    featured: true,
    releaseOrder: 2, // #2 no Carrossel de Últimos Lançamentos
    coverImage: '/assets/capas/odontopediatria-vol1-3d.webp',
    coverStyle: '3d',
    spreads: ['/assets/amostras/odontopediatria-1.webp', '/assets/amostras/odontopediatria-2.webp'],
    languagesAvailable: ['PT-BR'],
    lpUrl: {
      pt: '/odontopediatria/',
      es: '/odontopediatria/',
      en: '/odontopediatria/'
    },
    volumeLabel: ['Volume 01', 'Volumen 01', 'Volume 01'],
    releaseBadge: ['Lançamento recente', 'Lanzamiento reciente', 'Recent release'],
    stageLabel: ['Clínica Pediátrica Completa', 'Clínica Pediátrica Completa', 'Complete Pediatric Clinic'],
    name: [
      'Atlas Visual de Odontopediatria Clínica · Vol. 1',
      'Atlas Visual de Odontopediatría Clínica · Vol. 1',
      'Visual Atlas of Clinical Pediatric Dentistry · Vol. 1'
    ],
    subtitle: [
      'Anatomia Decídua, Terapia Pulpar, Manejo Infantil + 3 Guias Práticos',
      'Anatomía Temporal, Terapia Pulpar, Manejo Infantil + 3 Guías Prácticas',
      'Primary Anatomy, Pulp Therapy, Behavior Guidance + 3 Practical Guides'
    ],
    pitch: [
      'Entenda por que o dente decíduo não é um permanente em miniatura e conduza atendimentos infantis com segurança do diagnóstico ao manejo.',
      'Comprende por qué el diente temporal no es un permanente en miniatura y conduce la clínica infantil con seguridad.',
      'Understand why primary teeth are not miniature permanent teeth and lead pediatric appointments with clinical confidence.'
    ],
    idealFor: [
      'Estudantes de graduação em Odontopediatria, clínicos gerais que atendem crianças e pós-graduandos.',
      'Estudiantes de odontopediatría, odontólogos generales que atienden niños y alumnos de posgrado.',
      'Dental students in pediatric rotations, general dentists treating children, and postgraduate trainees.'
    ],
    comparisonNote: [
      'Edição principal de Odontopediatria — na página da oferta você também confere a coleção com os 3 Guias Práticos de consultório.',
      'Edición principal de Odontopediatría — en la página de oferta también verás la colección con las 3 Guías Prácticas.',
      'Core Pediatric Dentistry volume — visit the offer page to see the full collection including 3 chairside guides.'
    ],
    specs: [
      ['199 páginas (atlas)', '199 páginas (atlas)', '199 pages (atlas)'],
      ['9 módulos', '9 módulos', '9 modules'],
      ['+ 3 Guias Práticos', '+ 3 Guías Prácticas', '+ 3 Practical Guides'],
      ['270 págs. na coleção', '270 págs. en colección', '270 pp. full set']
    ],
    highlights: [
      ['Anatomia comparada decíduo × permanente, câmara pulpar e rizólise', 'Anatomía comparada temporal × permanente, cámara pulpar y rizólisis', 'Comparative primary vs. permanent anatomy, pulp chambers, and resorption'],
      ['Terapia pulpar, trauma em dentes de leite e dentística pediátrica', 'Terapia pulpar, trauma en dientes temporales y operatoria pediátrica', 'Pulp therapy, primary dental trauma, and pediatric restorative care'],
      ['Acompanha opção com Manual de Bancada, Playbook de Comunicação e Kit Consultório', 'Incluye opción con Manual de Consulta, Playbook de Comunicación y Kit Clínica', 'Available with Chairside Manual, Communication Playbook, and Clinic Kit']
    ],
    terms: 'odontopediatria pediatria vol 1 deciduo leite crianca infantil pulpotomia manejo comportamento guia'
  },
  {
    id: 'buco-vol-1',
    specialtyId: 'bucomaxilofacial',
    theme: 'cirurgia',
    volume: 1,
    status: 'available',
    featured: true,
    releaseOrder: 3, // #3 no Carrossel de Últimos Lançamentos
    coverImage: '/assets/capas/buco-vol1-3d.webp',
    coverStyle: '3d',
    spreads: ['/assets/amostras/cirurgia-1.webp', '/assets/amostras/cirurgia-2.webp'],
    languagesAvailable: ['PT-BR', 'EN'],
    lpUrl: {
      pt: '/bucomaxilo/',
      es: '/bucomaxilo/',
      en: '/omfs/'
    },
    volumeLabel: ['Volume 01', 'Volumen 01', 'Volume 01'],
    releaseBadge: ['Mais procurado', 'Más buscado', 'Most popular'],
    stageLabel: ['Fundamentos & Cirurgia Ambulatorial', 'Fundamentos y Cirugía Ambulatoria', 'Foundations & Outpatient Surgery'],
    name: [
      'Atlas Visual de Cirurgia e Traumatologia Bucomaxilofacial · Vol. 1',
      'Atlas Visual de Cirugía y Traumatología Maxilofacial · Vol. 1',
      'Visual Atlas of Oral & Maxillofacial Surgery · Vol. 1'
    ],
    subtitle: [
      'Anatomia Cirúrgica, Exodontias, Terceiros Molares e Condutas + 3 Guias',
      'Anatomía Quirúrgica, Exodoncias, Terceros Molares y Conductas + 3 Guías',
      'Surgical Anatomy, Extractions, Third Molars, and Clinical Workflows + 3 Guides'
    ],
    pitch: [
      '10 módulos e 120 temas em página dupla para dominar a anatomia cirúrgica maxilofacial, anestesia, exodontias complexas e pós-operatório.',
      '10 módulos y 120 temas en doble página para dominar la anatomía quirúrgica maxilofacial, anestesia, exodoncias complejas y posoperatorio.',
      '10 modules and 120 double-page spreads to master surgical anatomy, anesthesia, impacted extractions, and postoperative management.'
    ],
    idealFor: [
      'Estudantes de graduação em Cirurgia, recém-formados e dentistas que operam em consultório.',
      'Estudiantes de cirugía, recién graduados y odontólogos que realizan cirugía en consultorio.',
      'Dental students in oral surgery, early-career dentists, and outpatient clinicians.'
    ],
    comparisonNote: [
      'Ponto de partida ideal da trilogia Bucomaxilofacial — cobre toda a base anatômica e cirurgia ambulatorial antes do Vol. 2.',
      'Punto de partida ideal de la trilogía Maxilofacial — cubre toda la base anatómica y cirugía ambulatoria antes del Vol. 2.',
      'Ideal starting point of the OMFS trilogy — covers foundational anatomy and outpatient surgery before Vol. 2.'
    ],
    specs: [
      ['253 páginas', '253 páginas', '253 pages'],
      ['10 módulos · 120 temas', '10 módulos · 120 temas', '10 modules · 120 spreads'],
      ['+ 3 Guias (442 págs.)', '+ 3 Guías (442 págs.)', '+ 3 Guides (442 pp.)'],
      ['PT-BR · EN', 'PT-BR · EN', 'PT-BR · EN']
    ],
    highlights: [
      ['Anatomia cirúrgica detalhada de mandíbula, maxila, nervos e vasos', 'Anatomía quirúrgica detallada de mandíbula, maxilar, nervios y vasos', 'Detailed surgical anatomy of mandible, maxilla, nerves, and vessels'],
      ['Técnicas de retalhos, osteotomia, odontosecção e terceiros molares inclusos', 'Técnicas de colgajos, osteotomía, odontosección y terceros molares incluidos', 'Flap designs, osteotomy, tooth sectioning, and impacted third molars'],
      ['Disponível com 3 Guias: Farmacologia, Emergências Cirúrgicas e Instrumental', 'Disponible con 3 Guías: Farmacología, Emergencias Quirúrgicas e Instrumental', 'Available with 3 Guides: Pharmacology, Surgical Emergencies, and Instruments']
    ],
    terms: 'bucomaxilo buco vol 1 volume 1 cirurgia ambulatorial exodontia siso terceiro molar anestesia retalho ctbmf omfs'
  },
  {
    id: 'endodontia-vol-1',
    specialtyId: 'endodontia',
    theme: 'endodontia',
    volume: 1,
    status: 'available',
    featured: true,
    releaseOrder: 4, // #4 no Carrossel de Últimos Lançamentos
    coverImage: '/assets/capas/endodontia-vol1.webp',
    coverStyle: '2d', // Provisória 2D — trocar para mockup 3D quando chegar
    spreads: ['/assets/amostras/endodontia-1.webp', '/assets/amostras/endodontia-2.webp'],
    languagesAvailable: ['PT-BR', 'ES', 'EN'],
    lpUrl: {
      pt: '/endodontia/',
      es: '/es/endodontia/',
      en: '/en/endodontics/'
    },
    volumeLabel: ['Volume 01', 'Volumen 01', 'Volume 01'],
    releaseBadge: ['Clássico do acervo', 'Clásico del catálogo', 'Catalog bestseller'],
    stageLabel: ['Endodontia Clínica Completa', 'Endodoncia Clínica Completa', 'Complete Clinical Endodontics'],
    name: [
      '+120 Atlas Visuais de Endodontia Clínica',
      '+120 Atlas Visuales de Endodoncia Clínica',
      '120+ Visual Atlases of Clinical Endodontics'
    ],
    subtitle: [
      'Anatomia Pulpar, Sequência Clínica + 3 Bônus Exclusivos',
      'Anatomía Pulpar, Secuencia Clínica + 3 Bonos Exclusivos',
      'Pulp Anatomy, Clinical Workflow + 3 Exclusive Bonuses'
    ],
    pitch: [
      'Visualize câmara pulpar, canais radiculares, instrumentação e prevenção de erros clínicos em mais de 120 pranchas didáticas diretas ao ponto.',
      'Visualiza cámara pulpar, conductos radiculares, instrumentación y prevención de errores en más de 120 láminas didácticas.',
      'Visualize pulp chambers, root canals, instrumentation, and error prevention across 120+ crisp clinical plates.'
    ],
    idealFor: [
      'Estudantes de graduação, clínicos gerais e dentistas que buscam revisão visual rápida antes de atendimentos e provas.',
      'Estudiantes de pregrado, clínicos generales y odontólogos que buscan repaso visual rápido antes de clínica o exámenes.',
      'Dental students, general practitioners, and clinicians seeking fast visual review before clinic or board exams.'
    ],
    comparisonNote: [
      'Edição completa traduzida em múltiplos idiomas, acompanhada de 3 bônus de consulta clínica rápida.',
      'Edición completa traducida en varios idiomas, acompañada de 3 bonos de consulta clínica rápida.',
      'Complete multi-language edition paired with 3 quick-reference clinical bonuses.'
    ],
    specs: [
      ['+120 pranchas visuais', '+120 láminas visuales', '120+ visual plates'],
      ['+ 3 Bônus inclusos', '+ 3 Bonos incluidos', '+ 3 Included bonuses'],
      ['50 Mapas de Bolso', '50 Mapas de Bolsillo', '50 Pocket Maps'],
      ['PT · ES · EN', 'PT · ES · EN', 'PT · ES · EN']
    ],
    highlights: [
      ['Cortes longitudinais, vista oclusal, abertura coronária e anatomia apical', 'Cortes longitudinales, vista oclusal, apertura coronaria y anatomía apical', 'Longitudinal sections, occlusal access, and apical microanatomy'],
      ['Inclui Atlas de Erros e Acidentes + Guia Visual de Instrumental', 'Incluye Atlas de Errores y Accidentes + Guía Visual de Instrumental', 'Includes Errors & Complications Atlas + Visual Instrument Guide'],
      ['Acompanha 50 Mapas de Bolso prontos para revisão rápida no celular', 'Acompaña 50 Mapas de Bolsillo listos para repaso rápido en móvil', 'Includes 50 Pocket Maps built for rapid mobile review']
    ],
    terms: 'endodontia canal polpa radicular dentina lima irrigacao obturacao abertura erros acidentes mapas bolso endo'
  },
  {
    id: 'protese-vol-1',
    specialtyId: 'protese',
    theme: 'protese',
    volume: 1,
    status: 'available',
    featured: false,
    releaseOrder: 5,
    coverImage: '/assets/capas/protese-vol1.webp',
    coverStyle: '2d', // Provisória 2D — trocar para mockup 3D quando chegar
    spreads: ['/assets/amostras/protese-pt-1.webp', '/assets/amostras/protese-pt-2.webp'],
    spreadsByLang: {
      pt: ['/assets/amostras/protese-pt-1.webp', '/assets/amostras/protese-pt-2.webp'],
      es: ['/assets/amostras/protese-1.webp', '/assets/amostras/protese-2.webp'],
      en: ['/assets/amostras/protese-pt-1.webp', '/assets/amostras/protese-pt-2.webp']
    },
    languagesAvailable: ['PT-BR', 'ES'],
    lpUrl: {
      pt: '', // Ex.: '/protese/'
      es: '',
      en: ''
    },
    volumeLabel: ['Volume 01', 'Volumen 01', 'Volume 01'],
    releaseBadge: ['Reabilitação visual', 'Rehabilitación visual', 'Visual rehabilitation'],
    stageLabel: ['Prótese sobre Implantes', 'Prótesis sobre Implantes', 'Implant Prosthodontics'],
    name: [
      '+120 Mapas Visuais de Prótese sobre Implantes',
      '35 listas de revisión de prótesis sobre implantes',
      '120+ Visual Maps of Implant Prosthodontics'
    ],
    subtitle: [
      'Componentes Protéticos, Fluxo Reabilitador e Erros Clínicos + 3 Bônus',
      'Checklists paso a paso para rehabilitación implantosoportada sin errores',
      'Prosthetic Components, Rehabilitation Workflows & Clinical Errors + 3 Bonuses'
    ],
    pitch: [
      'Domine conexões protéticas, seleção de pilares, moldagem, oclusão e resolução de complicações em prótese sobre implantes com mapas visuais claros.',
      '35 listas de comprobación objetivas y mapas visuales para revisar cada fase de la rehabilitación implantosoportada sin olvidar ningún detalle.',
      'Master implant connections, abutment selection, impression techniques, occlusion, and troubleshooting with crisp visual maps.'
    ],
    idealFor: [
      'Clínicos gerais, implantodontistas, protesistas e estudantes de reabilitação oral.',
      'Clínicos generales, implantólogos, rehabilitadores y estudiantes de prótesis.',
      'General dentists, implantologists, prosthodontists, and oral rehabilitation trainees.'
    ],
    comparisonNote: [
      'Material focado no fluxo protético completo sobre implantes, da escolha do componente à entrega final.',
      'Material enfocado en el flujo protésico completo sobre implantes, desde el pilar hasta la entrega final.',
      'Focused on the complete implant prosthetic sequence, from component selection to final delivery.'
    ],
    specs: [
      ['+120 mapas visuais', '35 listas · mapas', '120+ visual maps'],
      ['Guia de Componentes', 'Guía de Componentes', 'Components Guide'],
      ['Erros & Complicações', 'Errores y Complicaciones', 'Errors & Complications'],
      ['50 Mapas de Bolso', '50 Mapas de Bolsillo', '50 Pocket Maps']
    ],
    highlights: [
      ['Seleção visual de pilares, conexões (HE, HI, Cone Morse) e parafusos', 'Selección visual de pilares, conexiones y componentes protésicos', 'Visual selection of abutments, connections, and prosthetic components'],
      ['Atlas de Erros e Complicações Protéticas para evitar retrabalho em clínica', 'Atlas de Errores y Complicaciones Protésicas para evitar retrabajos', 'Prosthetic Errors & Complications Atlas to prevent clinical remakes'],
      ['50 Mapas de Bolso para revisão ágil antes da moldagem e instalação', '50 Mapas de Bolsillo para repaso ágil antes de la impresión e instalación', '50 Pocket Maps for fast reference before impressions and delivery']
    ],
    terms: 'protese implantes mapas visuais listas revisao reabilitacao pilar cone morse componentes erros complicacoes'
  },
  {
    id: 'buco-vol-3',
    specialtyId: 'bucomaxilofacial',
    theme: 'cirurgia',
    volume: 3,
    status: 'upcoming', // Em breve!
    featured: false,
    releaseOrder: 6,
    coverImage: '/assets/capas/buco-vol3.webp',
    coverStyle: '2d',
    spreads: [],
    languagesAvailable: ['PT-BR'],
    lpUrl: {
      pt: '',
      es: '',
      en: ''
    },
    volumeLabel: ['Volume 03', 'Volumen 03', 'Volume 03'],
    releaseBadge: ['Em breve', 'Próximamente', 'Coming soon'],
    stageLabel: ['Ortognática, ATM & Reconstrução', 'Ortognática, ATM y Reconstrucción', 'Orthognathic, TMJ & Reconstruction'],
    name: [
      'Atlas Visual de Cirurgia e Traumatologia Bucomaxilofacial · Vol. 3',
      'Atlas Visual de Cirugía y Traumatología Maxilofacial · Vol. 3',
      'Visual Atlas of Oral & Maxillofacial Surgery · Vol. 3'
    ],
    subtitle: [
      'Cirurgia Ortognática, ATM e Reconstrução Maxilofacial Avançada',
      'Cirugía Ortognática, ATM y Reconstrucción Maxilofacial Avanzada',
      'Orthognathic Surgery, TMJ, and Advanced Maxillofacial Reconstruction'
    ],
    pitch: [
      'O volume que encerra a trilogia CTBMF: planejamento virtual em ortognática, cirurgia da ATM, enxertos e reconstruções complexas.',
      'El volumen que cierra la trilogía maxilofacial: planificación en ortognática, cirugía de ATM, injertos y reconstrucción avanzada.',
      'The closing volume of our OMFS trilogy: orthognathic planning, TMJ surgery, grafting, and complex reconstruction.'
    ],
    idealFor: [
      'Residentes avançados, especialistas em CTBMF e cirurgiões focados em deformidades dentofaciais e reconstrução.',
      'Residentes avanzados, especialistas en cirugía maxilofacial y cirujanos de deformidades dentofaciales.',
      'Senior residents, OMFS specialists, and surgeons focused on dentofacial deformities and reconstruction.'
    ],
    comparisonNote: [
      'Fechamento da trilogia Bucomaxilofacial (Vol. 1 → Vol. 2 → Vol. 3). Cadastre seu interesse para ser avisado no lançamento.',
      'Cierre de la trilogía Maxilofacial (Vol. 1 → Vol. 2 → Vol. 3). Registra tu interés para recibir aviso en el lanzamiento.',
      'Completes the OMFS trilogy (Vol. 1 → Vol. 2 → Vol. 3). Join the list to be notified as soon as it launches.'
    ],
    specs: [
      ['10 módulos avançados', '10 módulos avanzados', '10 advanced modules'],
      ['100 pranchas clínicas', '100 láminas clínicas', '100 clinical plates'],
      ['200 figuras ilustrativas', '200 figuras ilustrativas', '200 illustrations'],
      ['Em breve', 'Próximamente', 'Coming soon']
    ],
    highlights: [
      ['Osteotomias Le Fort I, BSSO, mentoplastia e planejamento cirúrgico', 'Osteotomías Le Fort I, BSSO, mentoplastia y planificación quirúrgica', 'Le Fort I, BSSO, genioplasty, and virtual surgical planning'],
      ['Abordagem cirúrgica da ATM, artrocentese, artroscopia e próteses', 'Abordaje quirúrgico de ATM, artrocentesis, artroscopia y prótesis', 'TMJ surgical management, arthrocentesis, arthroscopy, and prostheses'],
      ['Reconstrução de defeitos ósseos, enxertos e planejamento reconstrutivo', 'Reconstrucción de defectos óseos, injertos y planificación reconstructiva', 'Bone defect reconstruction, grafting, and reconstructive planning']
    ],
    terms: 'bucomaxilo buco vol 3 volume 3 ortognatica atm reconstrucao le fort bsso enxerto em breve ctbmf'
  }
];

// Seletor Rápido por Perfil (substitui a antiga seção Trilhas na Home)
const profiles = [
  {
    id: 'graduacao',
    icon: 'book',
    theme: 'endodontia',
    label: ['Graduação', 'Pregrado', 'Dental School'],
    headline: [
      'Construa base visual sólida para provas, pré-clínica e primeiros atendimentos.',
      'Construye una base visual sólida para exámenes, preclínica y tus primeros pacientes.',
      'Build a rock-solid visual foundation for exams, pre-clinic, and early patient care.'
    ],
    recommendations: [
      {
        productId: 'endodontia-vol-1',
        reason: [
          'Domine anatomia interna, abertura e sequência endodôntica sem decorar texto solto.',
          'Domina anatomía interna, apertura y secuencia endodóntica sin memorizar texto denso.',
          'Master pulp anatomy, access design, and endodontic steps without rote text memorization.'
        ]
      },
      {
        productId: 'odontopediatria-vol-1',
        reason: [
          'Enxergue na hora o que muda nos dentes decíduos e ganhe segurança na clínica infantil.',
          'Ve al instante qué cambia en los dientes temporales y gana seguridad en clínica infantil.',
          'Spot every primary-tooth difference instantly and approach pediatric clinic calmly.'
        ]
      },
      {
        productId: 'buco-vol-1',
        reason: [
          'Base anatômica completa e passo a passo visual de exodontias e terceiros molares.',
          'Base anatómica completa y paso a paso visual de exodoncias y terceros molares.',
          'Complete surgical anatomy plus step-by-step visuals for extractions and third molars.'
        ]
      }
    ]
  },
  {
    id: 'clinica-geral',
    icon: 'devices',
    theme: 'odontopediatria',
    label: ['Clínica Geral', 'Clínica General', 'General Practice'],
    headline: [
      'Consulta de bancada em segundos para atender casos variados com mais previsibilidade.',
      'Consulta rápida en segundos para resolver casos variados con mayor previsibilidad.',
      'Chairside reference in seconds to handle diverse daily cases with predictability.'
    ],
    recommendations: [
      {
        productId: 'endodontia-vol-1',
        reason: [
          'Pranchas objetivas + guia de erros e acidentes para consultar antes de cada sessão.',
          'Láminas objetivas + guía de errores y accidentes para revisar antes de cada sesión.',
          'Crisp plates + procedural error guide ready to check before every appointment.'
        ]
      },
      {
        productId: 'protese-vol-1',
        reason: [
          'Identifique componentes protéticos e evite complicações na reabilitação sobre implantes.',
          'Identifica componentes protésicos y evita complicaciones en rehabilitación sobre implantes.',
          'Select prosthetic components accurately and prevent implant rehabilitation remakes.'
        ]
      },
      {
        productId: 'odontopediatria-vol-1',
        reason: [
          'Protocolos rápidos e comunicação pediátrica para atender crianças sem improviso.',
          'Protocolos rápidos y comunicación pediátrica para atender niños sin improvisar.',
          'Rapid protocols and pediatric communication scripts for stress-free child visits.'
        ]
      }
    ]
  },
  {
    id: 'cirurgia-residencia',
    icon: 'layers',
    theme: 'cirurgia',
    label: ['Cirurgia & Residência', 'Cirugía y Residencia', 'Surgery & Residency'],
    headline: [
      'A trilogia completa de Bucomaxilofacial — do consultório ao trauma hospitalar e reconstrução.',
      'La trilogía completa de Cirugía Maxilofacial — del consultorio al trauma hospitalario y reconstrucción.',
      'The complete Oral & Maxillofacial Surgery trilogy — from clinic to hospital trauma and reconstruction.'
    ],
    recommendations: [
      {
        productId: 'buco-vol-1',
        reason: [
          'Vol. 1: anatomia cirúrgica, retalhos, terceiros molares e 3 guias de bancada.',
          'Vol. 1: anatomía quirúrgica, colgajos, terceros molares y 3 guías prácticas.',
          'Vol. 1: surgical anatomy, flaps, impacted molars, and 3 companion guides.'
        ]
      },
      {
        productId: 'buco-vol-2',
        reason: [
          'Vol. 2: fraturas faciais, acessos cirúrgicos camada a camada e infecções hospitalares.',
          'Vol. 2: fracturas faciales, accesos quirúrgicos capa por capa e infecciones hospitalarias.',
          'Vol. 2: facial fractures, layer-by-layer surgical approaches, and hospital infections.'
        ]
      },
      {
        productId: 'buco-vol-3',
        reason: [
          'Vol. 3 (Em breve): cirurgia ortognática, ATM e reconstrução avançada.',
          'Vol. 3 (Próximamente): cirugía ortognática, ATM y reconstrucción avanzada.',
          'Vol. 3 (Coming soon): orthognathic surgery, TMJ, and advanced reconstruction.'
        ]
      }
    ]
  },
  {
    id: 'revisao-provas',
    icon: 'bolt',
    theme: 'protese',
    label: ['Revisão & Provas', 'Repaso y Exámenes', 'Review & Exams'],
    headline: [
      'Condense semanas de leitura pesada em mapas visuais de alta retenção antes de provas e concursos.',
      'Condensa semanas de lectura pesada en mapas visuales de alta retención antes de exámenes.',
      'Condense weeks of heavy reading into high-retention visual maps before boards and exams.'
    ],
    recommendations: [
      {
        productId: 'endodontia-vol-1',
        reason: [
          '+120 pranchas + 50 Mapas de Bolso para revisão ativa rápida no celular.',
          '+120 láminas + 50 Mapas de Bolsillo para repaso activo rápido en el móvil.',
          '120+ plates + 50 Pocket Maps built for fast active recall on your phone.'
        ]
      },
      {
        productId: 'buco-vol-1',
        reason: [
          '120 temas em página dupla para fixar anatomia, anestesia e técnica cirúrgica.',
          '120 temas en doble página para fijar anatomía, anestesia y técnica quirúrgica.',
          '120 double-page spreads to lock in anatomy, anesthesia, and surgical technique.'
        ]
      },
      {
        productId: 'buco-vol-2',
        reason: [
          '120 pranchas de trauma facial, acessos e espaços fasciais muito cobrados em residências.',
          '120 láminas de trauma facial, accesos y espacios fasciales muy evaluados en residencias.',
          '120 plates covering facial trauma, approaches, and fascial spaces heavily tested in boards.'
        ]
      }
    ]
  }
];

const upcoming = [
  {
    id: 'dentistica',
    icon: 'spark',
    theme: 'endodontia',
    name: ['Dentística', 'Operatoria dental', 'Operative dentistry'],
    focus: ['Restaurações estéticas, estratificação e adesão', 'Restauraciones estéticas, estratificación y adhesión', 'Esthetic restorations, layering & adhesion']
  },
  {
    id: 'periodontia',
    icon: 'layers',
    theme: 'cirurgia',
    name: ['Periodontia', 'Periodoncia', 'Periodontics'],
    focus: ['Tecidos periodontais, classificação e cirurgia plástica', 'Tejidos periodontales, clasificación y cirugía plástica', 'Periodontal tissues, staging & plastic surgery']
  },
  {
    id: 'radiologia',
    icon: 'eye',
    theme: 'protese',
    name: ['Radiologia', 'Radiología', 'Dental radiology'],
    focus: ['Interpretação radiográfica, TCFC e achados', 'Interpretación radiográfica, CBCT y hallazgos', 'Radiographic interpretation, CBCT & findings']
  },
  {
    id: 'ortodontia',
    icon: 'grid',
    theme: 'odontopediatria',
    name: ['Ortodontia', 'Ortodoncia', 'Orthodontics'],
    focus: ['Oclusão, cefalometria e biomecânica visual', 'Oclusión, cefalometría y biomecánica visual', 'Occlusion, cephalometrics & visual biomechanics']
  }
];

const suggestionChips = [
  ['Bucomaxilo Vol. 3', 'Maxilofacial Vol. 3', 'OMFS Vol. 3'],
  ['Dentística', 'Operatoria dental', 'Operative dentistry'],
  ['Periodontia', 'Periodoncia', 'Periodontics'],
  ['Radiologia', 'Radiología', 'Dental radiology'],
  ['Ortodontia', 'Ortodoncia', 'Orthodontics'],
  ['Anestesiologia', 'Anestesiología', 'Anesthesiology']
];

const faqItems = [
  {
    q: ['Como acesso minha compra?', '¿Cómo accedo a mi compra?', 'How do I access my purchase?'],
    a: copy.areaHelp
  },
  {
    q: [
      'Como funciona o portal da OdontoLibrary?',
      '¿Cómo funciona el portal de OdontoLibrary?',
      'How does the OdontoLibrary portal work?'
    ],
    a: [
      'Aqui você navega por todas as especialidades, compara os volumes de cada área e escolhe a obra ideal. Ao clicar em um infoproduto, você vai direto para a página oficial da oferta com amostras interativas, bônus e compra segura.',
      'Aquí navegas por todas las especialidades, comparas los volúmenes de cada área y eliges la obra ideal. Al pulsar en un producto, vas directo a su página oficial con muestras interactivas, bonos y compra segura.',
      'Here you browse every specialty, compare volumes within each discipline, and pick the edition you need. Clicking any title takes you directly to its official offer page with interactive previews, bonuses, and secure checkout.'
    ]
  },
  {
    q: [
      'Posso estudar no celular, tablet e computador?',
      '¿Puedo estudiar en móvil, tableta y ordenador?',
      'Can I study on my phone, tablet, and computer?'
    ],
    a: [
      'Sim. Todos os atlas e guias da OdontoLibrary são digitais em alta resolução, pensados para leitura confortável e zoom nítido no celular, iPad/tablet ou computador.',
      'Sí. Todos los atlas y guías de OdontoLibrary son digitales en alta resolución, pensados para una lectura cómoda y zoom nítido en móvil, tableta u ordenador.',
      'Yes. Every OdontoLibrary atlas and guide is delivered in high-resolution digital format built for crisp zoom and comfortable reading on phone, tablet, or desktop.'
    ]
  },
  {
    q: [
      'Preciso comprar o Volume 1 antes do Volume 2 em Bucomaxilofacial?',
      '¿Necesito comprar el Volumen 1 antes del Volumen 2 en Maxilofacial?',
      'Do I need Volume 1 before Volume 2 in Oral & Maxillofacial Surgery?'
    ],
    a: [
      'Não obrigatoriamente. O Vol. 1 foca em anatomia cirúrgica e cirurgia ambulatorial, enquanto o Vol. 2 foca em trauma facial, acessos cirúrgicos e ambiente hospitalar. Eles se complementam, mas podem ser adquiridos separadamente.',
      'No obligatoriamente. El Vol. 1 se enfoca en anatomía quirúrgica y cirugía ambulatoria, mientras que el Vol. 2 aborda trauma facial, accesos quirúrgicos y manejo hospitalario. Se complementan, pero pueden adquirirse por separado.',
      'Not necessarily. Vol. 1 focuses on surgical anatomy and outpatient procedures, while Vol. 2 focuses on facial trauma, surgical approaches, and hospital care. They complement each other and can be purchased independently.'
    ]
  },
  {
    q: [
      'Em quais idiomas os materiais estão disponíveis?',
      '¿En qué idiomas están disponibles los materiales?',
      'Which languages are the materials available in?'
    ],
    a: [
      'O portal detecta seu idioma automaticamente (PT, ES ou EN), e cada volume exibe claramente os idiomas disponíveis na sua ficha — como Endodontia (PT, ES e EN) e Bucomaxilofacial Vol. 1 (PT e EN).',
      'El portal detecta tu idioma automáticamente (PT, ES o EN), y cada volumen muestra claramente los idiomas disponibles en su ficha — como Endodoncia (PT, ES y EN) y Maxilofacial Vol. 1 (PT y EN).',
      'The portal automatically detects your language (PT, ES, or EN), and each edition clearly lists its available languages — such as Endodontics (PT, ES, EN) and OMFS Vol. 1 (PT, EN).'
    ]
  },
  {
    q: [
      'O Combo OdontoLibrary Completo já está disponível?',
      '¿El Combo OdontoLibrary Completo ya está disponible?',
      'Is the Full OdontoLibrary Bundle available yet?'
    ],
    a: [
      'O Combo Completo está em construção. Por enquanto você pode adquirir qualquer volume ou coleção individualmente pela página de cada especialidade e deixar seu e-mail para ser avisado quando o combo abrir.',
      'El Combo Completo está en construcción. Mientras tanto puedes adquirir cualquier volumen o colección individualmente desde cada especialidad y dejar tu correo para recibir aviso cuando abra.',
      'The Full Bundle is currently under construction. In the meantime, you can get any individual volume or specialty set and leave your email to be notified when the full bundle opens.'
    ]
  }
];
