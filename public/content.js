// Ordem dos idiomas em cada linha: português, espanhol e inglês [pt, es, en].
// Edite aqui a configuração central, os textos, o catálogo, lançamentos, trilhas, roadmap e FAQ.
const languages = ['pt', 'es', 'en'];

const siteConfig = {
  utmSource: 'odontolibrary',
  utmMedium: 'site',
  bundleUrl: '#oferta-combo', // Troque pela URL oficial do Combo / Acervo Completo na Hotmart
  memberAreaUrl: '',          // Opcional: URL da área de membros (Hotmart Club) — ativa o link "Já sou aluno" no rodapé
  suggestionEndpoint: '',     // Opcional: URL para receber sugestões da Seção 5 via POST JSON (ex.: Formspree, Web3Forms ou webhook)
  suggestionWhatsapp: '',     // Opcional: número com DDI (ex.: '5511999999999') ou link wa.me como alternativa de envio
  metaPixelId: '',            // Opcional: ID do Meta Pixel (preencha para ativar rastreamento na Meta)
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
  tracksNav: ['Trilhas', 'Rutas', 'Paths'],
  upcomingNav: ['Próximos', 'Próximos', 'Upcoming'],
  faqNav: ['FAQ', 'FAQ', 'FAQ'],
  fullAccessNav: ['Acesso completo', 'Acceso completo', 'Full access'],
  about: ['Sobre', 'Acerca de', 'About'],
  language: ['Idioma', 'Idioma', 'Language'],
  saved: ['Meus livros', 'Mis libros', 'My books'],
  tag: ['Biblioteca digital', 'Biblioteca digital', 'Digital library'],
  title1: ['O que vamos', '¿Qué vamos', 'What shall we'],
  title2: ['estudar hoje?', 'a estudiar hoy?', 'study today?'],
  subtitle: ['Atlas e guias ilustrados para estudar cada detalhe.', 'Atlas y guías ilustradas para estudiar cada detalle.', 'Illustrated atlases and guides to study every detail.'],
  art: ['Molar sobre um atlas ilustrado aberto', 'Molar sobre un atlas ilustrado abierto', 'Molar above an open illustrated atlas'],
  explore: ['Explorar acervo', 'Explorar biblioteca', 'Browse library'],
  all: ['Ver todas', 'Ver todas', 'View all'],
  preview: ['Ver amostra', 'Ver muestra', 'View sample'],
  buy: ['Adquirir material', 'Adquirir material', 'Get material'],
  buyComplete: ['Adquirir acervo completo', 'Adquirir biblioteca completa', 'Get full library'],
  buyLastPage: ['Adquirir material completo', 'Adquirir material completo', 'Get full material'],
  start1: ['Por onde', '¿Por dónde', 'Where to'],
  start2: ['começar?', 'empezar?', 'start?'],
  help: ['Me ajude a escolher', 'Ayúdame a elegir', 'Help me choose'],
  endodontia: ['Endodontia', 'Endodoncia', 'Endodontics'],
  cirurgia: ['Cirurgia', 'Cirugía', 'Surgery'],
  protese: ['Prótese', 'Prótesis', 'Prosthetics'],
  odontopediatria: ['Odontopediatria', 'Odontopediatría', 'Pediatric dentistry'],
  skip: ['Ir ao conteúdo', 'Ir al contenido', 'Skip to content'],
  replay: ['Rever abertura', 'Repetir inicio', 'Replay welcome'],
  search: ['Buscar no acervo', 'Buscar en la biblioteca', 'Search library'],
  close: ['Fechar', 'Cerrar', 'Close'],
  back: ['Voltar', 'Volver', 'Back'],
  save: ['Salvar', 'Guardar', 'Save'],
  remove: ['Remover dos meus livros', 'Quitar de mis libros', 'Remove from my books'],
  added: ['Salvo', 'Guardado', 'Saved'],
  inBrowser: ['Sua seleção fica salva neste navegador.', 'Tu selección se guarda en este navegador.', 'Your selection is saved in this browser.'],
  inMemory: ['Seu navegador permite salvar apenas nesta sessão.', 'Tu navegador solo permite guardar durante esta sesión.', 'Your browser can only save books for this session.'],
  empty: ['Toque no marcador de um livro para guardá-lo aqui.', 'Pulsa el marcador de un libro para guardarlo aquí.', 'Select a bookmark to keep a book here.'],
  noMatches: ['Nenhum resultado. Tente outra especialidade.', 'Sin resultados. Prueba otra especialidad.', 'No results. Try another specialty.'],
  choose: ['O que você quer estudar primeiro?', '¿Qué quieres estudiar primero?', 'What would you like to study first?'],
  description: [
    'A OdontoLibrary reúne atlas e guias ilustrados de odontologia. Escolha uma especialidade, folheie uma amostra e salve os materiais que quer estudar depois.',
    'OdontoLibrary reúne atlas y guías ilustradas de odontología. Elige una especialidad, hojea una muestra y guarda los materiales que quieras estudiar después.',
    'OdontoLibrary brings together illustrated dental atlases and guides. Choose a specialty, browse a sample and save books to study later.'
  ],
  sampleLanguage: ['Idioma da amostra', 'Idioma de la muestra', 'Sample language'],
  next: ['Próxima página', 'Página siguiente', 'Next page'],
  prev: ['Página anterior', 'Página anterior', 'Previous page'],
  zoom: ['Ampliar ou ajustar a página', 'Ampliar o ajustar la página', 'Zoom or fit page'],
  page: ['Página', 'Página', 'Page'],
  studentArea: ['Já sou aluno', 'Ya soy alumno', 'Member area'],
  offerPlaceholderNotice: [
    'Link de oferta em configuração. Explore abaixo os formatos de acesso ou folheie uma amostra gratuita.',
    'Enlace de oferta en configuración. Explora abajo los formatos de acceso o consulta una muestra gratuita.',
    'Offer link is being configured. Explore the access options below or browse a free sample.'
  ],
  offerComboNotice: [
    'Configure a URL oficial do Combo na Hotmart em siteConfig.bundleUrl no arquivo content.js.',
    'Configura la URL oficial del Combo en Hotmart en siteConfig.bundleUrl dentro de content.js.',
    'Set your official Hotmart Bundle URL in siteConfig.bundleUrl inside content.js.'
  ],
  linkSoonNotice: [
    'Este link institucional pode ser configurado em siteConfig.links no arquivo content.js.',
    'Este enlace institucional puede configurarse en siteConfig.links dentro de content.js.',
    'This institutional link can be configured in siteConfig.links inside content.js.'
  ],
  releasesTag: ['Destaques do acervo', 'Destacados del catálogo', 'Library highlights'],
  releasesTitle: ['Últimos lançamentos', 'Últimos lanzamientos', 'Latest releases'],
  carouselLabel: ['Carrossel de últimos lançamentos', 'Carrusel de últimos lanzamientos', 'Latest releases carousel'],
  prevSlide: ['Lançamento anterior', 'Lanzamiento anterior', 'Previous release'],
  nextSlide: ['Próximo lançamento', 'Siguiente lanzamiento', 'Next release'],
  goToSlide: ['Ir para o lançamento', 'Ir al lanzamiento', 'Go to release'],
  slideOf: ['de', 'de', 'of'],
  benefitsTag: ['Estudo com clareza', 'Estudio con claridad', 'Study with clarity'],
  benefitsTitle: ['Como a OdontoLibrary ajuda no estudo', 'Cómo OdontoLibrary te ayuda a estudiar', 'How OdontoLibrary supports your study'],
  benefitsLead: [
    'Materiais organizados para enxergar a anatomia com clareza, revisar protocolos com rapidez e estudar com leveza.',
    'Materiales organizados para ver la anatomía con claridad, repasar protocolos con rapidez y estudiar con fluidez.',
    'Materials designed to clarify anatomy, speed up protocol reviews, and make studying effortless.'
  ],
  benefit1Title: ['Aprendizado visual', 'Aprendizaje visual', 'Visual learning'],
  benefit1Desc: [
    'Atlas e ilustrações anatômicas claras no lugar de blocos infinitos de texto.',
    'Atlas e ilustraciones anatómicas claras en lugar de bloques interminables de texto.',
    'Clear anatomical atlases and illustrations instead of endless walls of text.'
  ],
  benefit2Title: ['Consulta rápida', 'Consulta rápida', 'Quick reference'],
  benefit2Desc: [
    'Revisões e checklists práticos para consultar antes da prova ou da clínica.',
    'Repasos y listas prácticas para consultar antes del examen o de la clínica.',
    'Practical summaries and checklists ready right before exams or clinic.'
  ],
  benefit3Title: ['Sua estante pessoal', 'Tu estantería personal', 'Your personal shelf'],
  benefit3Desc: [
    'Salve materiais em Meus livros e retome sua leitura quando quiser.',
    'Guarda materiales en Mis libros y retoma tu lectura cuando quieras.',
    'Save titles in My books and pick up your studies whenever you want.'
  ],
  benefit4Title: ['Conforto em qualquer tela', 'Comodidad en cualquier pantalla', 'Comfort on any screen'],
  benefit4Desc: [
    'Leitura e zoom pensados para celular, tablet e computador.',
    'Lectura y zoom pensados para móvil, tableta y ordenador.',
    'Reading and zoom crafted for phone, tablet, and desktop.'
  ],
  tracksTag: ['Por onde começar', 'Por dónde empezar', 'Where to start'],
  tracksTitle: ['Trilhas por objetivo de estudo', 'Rutas según tu objetivo de estudio', 'Study paths by course stage'],
  tracksLead: [
    'Escolha o momento mais próximo da sua rotina para abrir os materiais recomendados e montar seu plano de revisão.',
    'Elige el momento más cercano a tu rutina para abrir los materiales recomendados y armar tu plan de repaso.',
    'Choose the stage closest to your routine to open recommended volumes and build your study flow.'
  ],
  recommendedBooks: ['Materiais recomendados', 'Materiales recomendados', 'Recommended titles'],
  trackBuyCta: ['Adquirir material', 'Adquirir material', 'Get material'],
  trackSampleCta: ['Ver amostra', 'Ver muestra', 'View sample'],
  upcomingTag: ['Roadmap editorial', 'Hoja de ruta editorial', 'Editorial roadmap'],
  upcomingTitle: ['Próximos lançamentos', 'Próximos lanzamientos', 'Upcoming releases'],
  upcomingLead: [
    'Novas especialidades ilustradas já estão em produção para expandir o acervo da OdontoLibrary.',
    'Nuevas especialidades ilustradas ya están en producción para ampliar el catálogo de OdontoLibrary.',
    'New illustrated specialties are already in production to expand the OdontoLibrary catalog.'
  ],
  inProduction: ['Em produção', 'En producción', 'In production'],
  suggestTitle: ['Sugira a próxima especialidade', 'Sugiere la próxima especialidad', 'Suggest the next specialty'],
  suggestLead: [
    'Toque em um tema abaixo ou escreva a disciplina que mais ajudaria seus estudos agora.',
    'Pulsa un tema abajo o escribe la asignatura que más ayudaría a tus estudios ahora.',
    'Tap a quick topic below or write the subject that would help your studies most right now.'
  ],
  suggestTopicLabel: ['Especialidade ou tema desejado', 'Especialidad o tema deseado', 'Desired specialty or topic'],
  suggestTopicPlaceholder: ['Ex.: Dentística, Periodontia, Anestesiologia...', 'Ej.: Operatoria, Periodoncia, Anestesiología...', 'e.g. Operative dentistry, Periodontics, Anesthesia...'],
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
  suggestSuccessLocal: [
    'Sugestão registrada com carinho! Obrigado por ajudar a definir os próximos lançamentos.',
    '¡Sugerencia registrada! Gracias por ayudar a definir los próximos lanzamientos.',
    'Suggestion recorded! Thank you for helping shape our next releases.'
  ],
  suggestSuccessRemote: [
    'Sugestão enviada com sucesso! Avisaremos assim que houver novidades.',
    '¡Sugerencia enviada con éxito! Te avisaremos en cuanto haya novedades.',
    'Suggestion sent successfully! We will let you know when updates arrive.'
  ],
  suggestErrorRemote: [
    'Não foi possível enviar agora, mas deixamos sua sugestão salva neste navegador.',
    'No fue posible enviarla ahora, pero dejamos tu sugerencia guardada en este navegador.',
    'Could not reach the server right now, so we saved your suggestion in this browser.'
  ],
  suggestWhatsappCta: ['Enviar no WhatsApp', 'Enviar por WhatsApp', 'Send via WhatsApp'],
  suggestWhatsappText: [
    'Olá! Gostaria de sugerir este tema para a OdontoLibrary:',
    '¡Hola! Me gustaría sugerir este tema para OdontoLibrary:',
    'Hi! I would like to suggest this topic for OdontoLibrary:'
  ],
  offerTag: ['Acesso ao acervo', 'Acceso a la biblioteca', 'Library access'],
  offerTitle: ['Escolha o formato ideal para sua rotina', 'Elige el formato ideal para tu rutina', 'Choose the format that fits your study'],
  offerLead: [
    'Comece pela especialidade que você precisa hoje ou garanta todos os materiais atuais juntos em uma única oferta.',
    'Empieza por la especialidad que necesitas hoy o asegura todos los materiales actuales juntos en una única oferta.',
    'Start with the single specialty you need today or unlock all current titles together in one bundle.'
  ],
  singleBadge: ['Por especialidade', 'Por especialidad', 'By specialty'],
  singleTitle: ['Material avulso', 'Material individual', 'Single material'],
  singleDesc: [
    'Adquira apenas a especialidade que precisa agora e comece a revisar imediatamente.',
    'Adquiere solo la especialidad que necesitas ahora y comienza a repasar de inmediato.',
    'Get only the specialty you need right now and start reviewing right away.'
  ],
  singleP1: ['Ideal para focar na disciplina do semestre atual', 'Ideal para enfocarte en la asignatura del semestre actual', 'Ideal for focusing on your current semester subject'],
  singleP2: ['Amostra gratuita liberada para conhecer antes de adquirir', 'Muestra gratuita disponible para conocer antes de adquirir', 'Free sample available to preview before buying'],
  singleP3: ['Acesso imediato para estudar no celular, tablet ou computador', 'Acceso inmediato para estudiar en móvil, tableta u ordenador', 'Instant access to study on phone, tablet, or desktop'],
  singleCta: ['Explorar materiais avulsos', 'Explorar materiales individuales', 'Browse single titles'],
  comboBadge: ['Acervo completo', 'Biblioteca completa', 'Full library'],
  comboTitle: ['Combo OdontoLibrary', 'Combo OdontoLibrary', 'OdontoLibrary Bundle'],
  comboDesc: [
    'Todos os materiais atuais juntos em um único acesso com condição especial na Hotmart.',
    'Todos los materiales actuales juntos en un único acceso con condición especial en Hotmart.',
    'All current materials together in one access pass with a special offer on Hotmart.'
  ],
  comboP1: ['Inclui Endodontia, Cirurgia, Prótese e Odontopediatria', 'Incluye Endodoncia, Cirugía, Prótesis y Odontopediatría', 'Includes Endodontics, Surgery, Prosthetics, and Pediatric Dentistry'],
  comboP2: ['Acesso unificado em uma única compra, pronto para consulta', 'Acceso unificado en una sola compra, listo para consultar', 'Unified access in a single checkout, ready whenever you need it'],
  comboP3: ['Condição especial em relação à aquisição separada', 'Condición especial frente a la adquisición por separado', 'Special bundle savings compared to separate purchases'],
  faqTag: ['Dúvidas comuns', 'Dudas frecuentes', 'Common questions'],
  faqTitle: ['Perguntas frequentes', 'Preguntas frecuentes', 'Frequently asked questions'],
  faqLead: [
    'Tudo o que você precisa saber sobre acesso, dispositivos, idiomas e o funcionamento da biblioteca.',
    'Todo lo que necesitas saber sobre acceso, dispositivos, idiomas y el funcionamiento de la biblioteca.',
    'Everything you need to know about access, devices, languages, and how the library works.'
  ],
  footerPurpose: [
    'Atlas visuais e guias práticos de odontologia criados para transformar o estudo clínico e anatômico.',
    'Atlas visuales y guías prácticas de odontología creados para transformar el estudio clínico y anatómico.',
    'Visual dental atlases and practical guides built to make anatomical and clinical studying clearer.'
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

const books = [
  {
    id: 'endodontia',
    lang: 'PT-BR',
    pages: 3,
    name: ['Atlas Visual de Endodontia Clínica', 'Atlas visual de endodoncia clínica', 'Visual Atlas of Clinical Endodontics'],
    topic: ['Polpa e canais radiculares', 'Pulpa y conductos radiculares', 'Pulp and root canals'],
    terms: 'anatomia dente canal polpa dental dentina dentin root pulp',
    buyUrl: '#oferta-endodontia', // Ex.: 'https://odontolibrary.com/endodontia' ou link Hotmart
    checkoutUrl: '',              // Opcional: checkout direto Hotmart (se vazio, usa buyUrl)
    release: {
      featured: true,
      order: 1,
      badge: ['Lançamento em destaque', 'Lanzamiento destacado', 'Featured release'],
      pitch: [
        'Visualize câmara pulpar, canais radiculares e sequência clínica passo a passo em pranchas didáticas de alta nitidez.',
        'Visualiza cámara pulpar, conductos radiculares y secuencia clínica paso a paso en láminas didácticas de gran nitidez.',
        'Visualize the pulp chamber, root canals, and step-by-step clinical sequence in crisp educational plates.'
      ],
      highlights: [
        ['Cortes longitudinais, vista oclusal e microanatomia apical', 'Cortes longitudinales, vista oclusal y microanatomía apical', 'Longitudinal sections, occlusal views, and apical microanatomy'],
        ['Sequência clínica visual com cuidados e considerações', 'Secuencia clínica visual con cuidados y consideraciones', 'Visual clinical workflow with key precautions'],
        ['Ideal para revisar antes de provas e atendimentos', 'Ideal para repasar antes de exámenes y clínica', 'Built for fast review before exams and clinic']
      ],
      theme: 'endodontia',
      bannerImage: ''
    }
  },
  {
    id: 'cirurgia',
    lang: 'PT-BR',
    pages: 3,
    name: ['Atlas Visual de Cirurgia e Traumatologia Bucomaxilofacial · Vol. 1', 'Atlas visual de cirugía y traumatología maxilofacial · Vol. 1', 'Visual Atlas of Oral and Maxillofacial Surgery · Vol. 1'],
    topic: ['Cirurgia bucomaxilofacial', 'Cirugía maxilofacial', 'Oral and maxillofacial surgery'],
    terms: 'ctbmf mandibula cranio cirurgia bucal maxilar trauma',
    buyUrl: '#oferta-cirurgia',
    checkoutUrl: '',
    release: {
      featured: true,
      order: 2,
      badge: ['Novo volume', 'Nuevo volumen', 'New volume'],
      pitch: [
        '10 módulos e 120 pranchas clínicas para dominar a anatomia cirúrgica maxilofacial e planejar condutas com segurança.',
        '10 módulos y 120 láminas clínicas para dominar la anatomía quirúrgica maxilofacial y planificar conductas con seguridad.',
        '10 modules and 120 clinical plates to master maxillofacial surgical anatomy and plan procedures confidently.'
      ],
      highlights: [
        ['10 módulos estruturados e 120 pranchas clínicas ilustradas', '10 módulos estructurados y 120 láminas clínicas ilustradas', '10 structured modules and 120 illustrated clinical plates'],
        ['Referências anatômicas claras de mandíbula, maxila e crânio', 'Referencias anatómicas claras de mandíbula, maxilar y cráneo', 'Clear anatomical landmarks across mandible, maxilla, and skull'],
        ['Consulta ágil para clínica integrada e CTBMF', 'Consulta ágil para clínica integrada y cirugía', 'Fast consultation for integrated clinic and oral surgery']
      ],
      theme: 'cirurgia',
      bannerImage: ''
    }
  },
  {
    id: 'protese',
    lang: 'ES',
    pages: 2,
    name: ['35 listas de revisão de próteses sobre implantes', '35 listas de comprobación para la revisión de prótesis', '35 Implant Prosthodontics Review Checklists'],
    topic: ['Próteses e implantes', 'Prótesis e implantes', 'Prostheses and implants'],
    terms: 'coroa reabilitacao implantes proteses checklist implant',
    buyUrl: '#oferta-protese',
    checkoutUrl: '',
    release: {
      featured: true,
      order: 3,
      badge: ['Guia prático · ES', 'Guía práctica · ES', 'Practical guide · ES'],
      pitch: [
        '35 listas de verificação objetivas para testar seu domínio em reabilitação implantossuportada ponto a ponto.',
        '35 listas de verificación objetivas para comprobar tu dominio en rehabilitación implantosoportada punto por punto.',
        '35 structured review checklists to test your grasp of implant prosthodontics step by step.'
      ],
      highlights: [
        ['35 checklists práticos dos fundamentos à fase protética', '35 listas prácticas desde los fundamentos hasta la fase protésica', '35 practical checklists from fundamentals to prosthetic phases'],
        ['Autoavaliação de domínio para identificar pontos de revisão', 'Autoevaluación de dominio para detectar puntos de repaso', 'Built-in mastery self-check to spot review gaps'],
        ['Formato enxuto pensado para revisão ativa antes da clínica', 'Formato ágil pensado para repaso activo antes de la clínica', 'Focused layout built for active recall before clinic']
      ],
      theme: 'protese',
      bannerImage: ''
    }
  },
  {
    id: 'odontopediatria',
    lang: 'PT-BR',
    pages: 3,
    name: ['Atlas Visual de Odontopediatria', 'Atlas visual de odontopediatría', 'Visual Atlas of Pediatric Dentistry'],
    topic: ['Anatomia dos dentes de leite', 'Anatomía de los dientes de leche', 'Anatomy of primary teeth'],
    terms: 'deciduo leite infantil crianca pediatria pedodontia ninos child',
    buyUrl: '#oferta-odontopediatria',
    checkoutUrl: '',
    release: {
      featured: true,
      order: 4,
      badge: ['Edição ilustrada', 'Edición ilustrada', 'Illustrated edition'],
      pitch: [
        'Entenda por que o dente decíduo não é um permanente em miniatura, com comparações morfológicas claras e dicas de atlas.',
        'Comprende por qué el diente temporal no es un permanente en miniatura, con comparaciones morfológicas claras y consejos clínicos.',
        'Understand why primary teeth are not miniature permanent teeth, with clear morphological comparisons and atlas tips.'
      ],
      highlights: [
        ['Espessura de tecidos, câmara pulpar e rizólise em foco', 'Espesor de tejidos, cámara pulpar y rizólisis en foco', 'Tissue thickness, pulp chamber, and root resorption in focus'],
        ['Anatomia comparada entre dentição decídua e permanente', 'Anatomía comparada entre dentición temporal y permanente', 'Comparative anatomy between primary and permanent dentition'],
        ['Notas clínicas diretas para preparos e abordagem infantil', 'Notas clínicas directas para preparaciones y enfoque pediátrico', 'Concise clinical tips for preparations and pediatric care']
      ],
      theme: 'odontopediatria',
      bannerImage: ''
    }
  }
];

const tracks = [
  {
    id: 'ciclo-basico',
    step: ['Trilha 01', 'Ruta 01', 'Path 01'],
    title: ['Ciclo básico e anatomia', 'Ciclo básico y anatomía', 'Foundations & anatomy'],
    description: [
      'Para construir base sólida em morfologia dental, câmara pulpar e diferenças entre dentição decídua e permanente.',
      'Para construir una base sólida en morfología dental, cámara pulpar y diferencias entre dentición temporal y permanente.',
      'Build a strong foundation in dental morphology, pulp anatomy, and primary vs. permanent tooth structure.'
    ],
    bookIds: ['endodontia', 'odontopediatria'],
    primaryBookId: 'endodontia',
    theme: 'endodontia'
  },
  {
    id: 'clinica-cirurgia',
    step: ['Trilha 02', 'Ruta 02', 'Path 02'],
    title: ['Clínica integrada e cirurgia', 'Clínica integrada y cirugía', 'Integrated clinic & surgery'],
    description: [
      'Para ganhar segurança nos atendimentos combinando referências de cirurgia bucomaxilofacial e condutas em endodontia.',
      'Para ganar seguridad en clínica combinando referencias de cirugía maxilofacial y protocolos de endodoncia.',
      'Gain clinical confidence by pairing oral and maxillofacial surgery references with endodontic workflows.'
    ],
    bookIds: ['cirurgia', 'endodontia'],
    primaryBookId: 'cirurgia',
    theme: 'cirurgia'
  },
  {
    id: 'reabilitacao',
    step: ['Trilha 03', 'Ruta 03', 'Path 03'],
    title: ['Reabilitação e prática clínica', 'Rehabilitación y práctica clínica', 'Rehabilitation & clinical practice'],
    description: [
      'Para revisar fluxos de prótese sobre implantes e consolidar o planejamento cirúrgico-protético do dia a dia.',
      'Para repasar flujos de prótesis sobre implantes y consolidar la planificación quirúrgico-protésica diaria.',
      'Review implant prosthodontics workflows and sharpen everyday surgical-prosthetic planning.'
    ],
    bookIds: ['protese', 'cirurgia'],
    primaryBookId: 'protese',
    theme: 'protese'
  }
];

const upcoming = [
  {
    id: 'dentistica',
    icon: 'spark',
    theme: 'endodontia',
    name: ['Dentística', 'Operatoria dental', 'Operative dentistry'],
    focus: ['Restaurações estéticas e adesão', 'Restauraciones estéticas y adhesión', 'Esthetic restorations & adhesion']
  },
  {
    id: 'periodontia',
    icon: 'layers',
    theme: 'cirurgia',
    name: ['Periodontia', 'Periodoncia', 'Periodontics'],
    focus: ['Tecidos periodontais e raspagem', 'Tejidos periodontales y raspado', 'Periodontal tissues & scaling']
  },
  {
    id: 'radiologia',
    icon: 'eye',
    theme: 'protese',
    name: ['Radiologia', 'Radiología', 'Dental radiology'],
    focus: ['Interpretação radiográfica e achados', 'Interpretación radiográfica y hallazgos', 'Radiographic interpretation & findings']
  },
  {
    id: 'ortodontia',
    icon: 'grid',
    theme: 'odontopediatria',
    name: ['Ortodontia', 'Ortodoncia', 'Orthodontics'],
    focus: ['Oclusão, cefalometria e movimentação', 'Oclusión, cefalometría y movimiento', 'Occlusion, cephalometrics & movement']
  }
];

const suggestionChips = [
  ['Dentística', 'Operatoria dental', 'Operative dentistry'],
  ['Periodontia', 'Periodoncia', 'Periodontics'],
  ['Radiologia', 'Radiología', 'Dental radiology'],
  ['Ortodontia', 'Ortodoncia', 'Orthodontics'],
  ['Anestesiologia', 'Anestesiología', 'Anesthesiology'],
  ['Estomatologia', 'Estomatología', 'Oral medicine']
];

const faqItems = [
  {
    q: [
      'Como recebo o acesso após adquirir um material?',
      '¿Cómo recibo el acceso después de adquirir un material?',
      'How do I receive access after purchasing a material?'
    ],
    a: [
      'Assim que a compra é confirmada na Hotmart, você recebe o acesso automaticamente no e-mail cadastrado e pode abrir seu material de imediato.',
      'En cuanto se confirma la compra en Hotmart, recibes el acceso automáticamente en tu correo electrónico y puedes abrir tu material de inmediato.',
      'As soon as your purchase is confirmed on Hotmart, access is sent automatically to your email so you can open your material right away.'
    ]
  },
  {
    q: [
      'Posso estudar no celular, tablet e computador?',
      '¿Puedo estudiar en móvil, tableta y ordenador?',
      'Can I study on my phone, tablet, and computer?'
    ],
    a: [
      'Sim. Tanto o site quanto os materiais digitais foram pensados para leitura confortável em telas pequenas e grandes, com zoom detalhado nas pranchas.',
      'Sí. Tanto el sitio como los materiales digitales están pensados para una lectura cómoda en pantallas pequeñas y grandes, con zoom detallado en las láminas.',
      'Yes. Both the site and digital volumes are built for comfortable reading on small and large screens, with crisp zoom on every plate.'
    ]
  },
  {
    q: [
      'Em quais idiomas os materiais estão disponíveis?',
      '¿En qué idiomas están disponibles los materiales?',
      'Which languages are the materials available in?'
    ],
    a: [
      'A interface da OdontoLibrary funciona em português, espanhol e inglês, e cada volume indica claramente o idioma do conteúdo (como PT-BR ou ES) na amostra e nos detalhes.',
      'La interfaz de OdontoLibrary funciona en portugués, español e inglés, y cada volumen indica claramente el idioma del contenido (como PT-BR o ES) en la muestra y en los detalles.',
      'The OdontoLibrary interface works in Portuguese, Spanish, and English, and each title clearly shows its edition language (such as PT-BR or ES) in the details and sample.'
    ]
  },
  {
    q: [
      'Posso comprar uma especialidade separada ou o combo completo?',
      '¿Puedo comprar una especialidad por separado o el combo completo?',
      'Can I buy a single specialty or the complete bundle?'
    ],
    a: [
      'Você escolhe livremente: pode adquirir apenas o volume avulso da especialidade que precisa agora ou optar pelo Combo Acervo Completo com condição especial.',
      'Tú eliges libremente: puedes adquirir solo el volumen individual de la especialidad que necesitas ahora u optar por el Combo Biblioteca Completa con condición especial.',
      'You can choose either way: buy only the individual specialty title you need today or pick the Full Library Bundle with a special offer.'
    ]
  },
  {
    q: [
      'Como funciona a função "Meus livros"?',
      '¿Cómo funciona la función "Mis libros"?',
      'How does the "My books" feature work?'
    ],
    a: [
      'Ao clicar no ícone de marcador de qualquer material, ele fica salvo na sua estante local dentro deste navegador para você consultar e abrir amostras rapidamente sempre que voltar.',
      'Al pulsar el icono de marcador de cualquier material, queda guardado en tu estantería local dentro de este navegador para consultar y abrir muestras rápidamente cada vez que vuelvas.',
      'Clicking the bookmark icon on any title saves it to your local shelf in this browser so you can revisit and open samples quickly whenever you return.'
    ]
  }
];
