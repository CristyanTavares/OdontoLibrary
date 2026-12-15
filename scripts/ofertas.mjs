// Valores em reais. Sem checkout confirmado, o botão abre o formulário de avisos do portal.
// As amostras usam o número da página no PDF (incluindo capa e sumário).
export const ofertas = {
  endodontia: {
    titulo: 'Atlas Visual de Endodontia Clínica',
    descricao: 'Folheie o Atlas Visual de Endodontia Clínica. São 120 mapas em 10 módulos, um atlas de erros e acidentes, um guia de instrumental e 50 mapas de bolso.',
    planos: [
      { nome: 'Coleção completa', valor: 27.90, mapas: 120, checkout: 'https://pay.wiapy.com/FHvERJyl9vYI' }
    ],
    para: 'Para estudantes de Odontologia e profissionais da clínica geral',
    chamada: '120 mapas visuais de Endodontia Clínica',
    destaque: 'da anatomia dos canais à obturação.',
    introducao: 'Onde procurar o MV2 no primeiro molar superior? Abra o mapa 41 e compare a vista da câmara pulpar com o corte do dente. O atlas reúne ilustrações, legendas e sequências clínicas para revisar antes da aula, da clínica ou da prova.',
    faixa: ['Anatomia dente a dente', 'Testes e diagnóstico', 'Limas e instrumentação', '50 mapas para o celular'],
    pergunta: 'Quantos canais você vê?',
    convite: 'Mude o ângulo e confira.',
    contexto: 'Na vista oclusal, você identifica as entradas. No corte longitudinal, acompanha o trajeto dos canais. O atlas aproxima as duas vistas e ajuda a relacionar o desenho de cada dente ao que você estudou em aula.',
    exemplos: [
      ['ANATOMIA INTERNA', 'Uma raiz pode ter dois canais?', 'Compare os oito padrões de Vertucci e depois procure os pontos de divisão e união nos desenhos dos incisivos inferiores.'],
      ['DIAGNÓSTICO', 'O que muda entre os quadros de dor pulpar?', 'Observe como o atlas organiza os achados, os sintomas e as respostas aos testes em colunas lado a lado.'],
      ['INSTRUMENTAL', 'Como reconhecer uma lima pela forma e pela cor?', 'Consulte a prancha de instrumentação e abra o guia de limas para conferir a sequência de cores e os calibres ISO.']
    ],
    leitura: {
      pagina: 43, modulo: '04 · ABERTURA CORONÁRIA',
      titulo: 'O primeiro molar superior', foco: 'visto por dois ângulos.',
      texto: 'Experimente ler o mapa 41 em três passagens. Amplie a imagem e confira as referências no próprio atlas.',
      passos: [
        ['Observe a vista de cima', 'Localize as entradas dos canais na ilustração central e identifique quais referências aparecem na legenda.'],
        ['Compare com o corte longitudinal', 'Volte à mesma raiz na segunda figura. Acompanhe o trajeto que ficava oculto na primeira vista.'],
        ['Teste sua memória', 'Cubra os nomes, descreva a imagem em voz alta e use o quadro de pontos-chave para conferir o que faltou.']
      ]
    },
    sumario: 'Da morfologia ao retratamento',
    modulos: [
      [12, 'Anatomia interna', 'Câmara pulpar, canais radiculares, classificação de Vertucci, istmos e canais em C.'],
      [24, 'Diagnóstico pulpar e periapical', 'Semiologia da dor, testes de sensibilidade, exames de imagem e diagnóstico diferencial.'],
      [34, 'Anestesia, urgências e isolamento', 'Anestesia suplementar, urgências endodônticas, isolamento absoluto e grampos.'],
      [48, 'Abertura coronária', 'Anatomia de incisivos, caninos, pré-molares e molares, localização do MV2 e magnificação.'],
      [60, 'Odontometria', 'Referências apicais, localizador eletrônico, radiografia, patência e glide path.'],
      [74, 'Preparo químico-mecânico', 'Instrumentação manual, ligas de níquel-titânio e movimentos rotatórios e reciprocantes.'],
      [86, 'Irrigação e medicação intracanal', 'Soluções irrigadoras, formas de ativação, medicação e selamento provisório.'],
      [98, 'Obturação e restauração', 'Cone principal, guta-percha, cimentos, técnicas de obturação e restauração.'],
      [110, 'Trauma e situações especiais', 'Ápice incompleto, traumatismos dentários, reabsorções e fraturas.'],
      [120, 'Retratamento e acompanhamento', 'Avaliação radiográfica, remoção de materiais, perfurações e cirurgia apical.']
    ],
    amostras: [
      [3, 'Polpa e canais radiculares'], [7, 'Ápice radiográfico e anatômico'],
      [8, 'Classificação de Vertucci'], [13, 'Leis de Krasner e Rankow'],
      [18, 'Polpa normal e pulpite reversível'], [23, 'Abscesso apical agudo e crônico'],
      [40, 'Incisivos superiores'], [43, 'Primeiro molar superior e MV2'],
      [45, 'Incisivos inferiores com dois canais'], [52, 'Constrição e forame apical'],
      [65, 'Instrumentação manual'], [69, 'Instrumentação rotatória de NiTi'],
      [82, 'Ativação de irrigantes'], [90, 'Guta-percha e estabilidade dimensional'],
      [109, 'Dente rachado e fratura vertical'], [113, 'Acompanhamento radiográfico']
    ],
    bonus: [
      ['Atlas Visual de Erros e Acidentes em Endodontia', '20 fichas', 'Compare situações como sobreinstrumentação, bloqueio e fratura de limas com as ilustrações de cada ocorrência.', [[3, 'Sobreinstrumentação'], [13, 'Bloqueio e compactação de detritos']]],
      ['Guia Visual de Limas, Brocas e Grampos de Isolamento', '20 fichas', 'Veja os instrumentos por família, confira os códigos de cor e relacione o desenho de cada peça ao seu nome.', [[2, 'Cores ISO das limas'], [3, 'Limas tipo K']]],
      ['50 Mapas de Bolso de Endodontia', '50 mapas', 'Revise grupos dentários, diagnóstico e instrumental em cartões verticais feitos para a tela do celular.', [[3, 'Canino superior'], [33, 'Brocas Gates-Glidden e Largo']]]
    ]
  },
  protese: {
    titulo: 'Atlas Visual de Prótese sobre Implantes',
    descricao: 'Conheça o Atlas Visual de Prótese sobre Implantes. Compare componentes, conexões e técnicas de moldagem em páginas reais e veja os planos básico e completo.',
    planos: [
      { nome: 'Plano básico', valor: 19.90, mapas: 50, checkout: '' },
      { nome: 'Coleção completa', valor: 27.90, mapas: 120, checkout: '' }
    ],
    para: 'Para estudantes de Odontologia, clínicos e profissionais de reabilitação oral',
    chamada: '120 mapas visuais de Prótese sobre Implantes',
    destaque: 'do primeiro componente à prótese final.',
    introducao: 'Implante, pilar, parafuso e coroa. Veja cada peça separada e depois montada no conjunto. Compare conexões, moldagens e tipos de prótese em pranchas ilustradas que acompanham o trabalho da clínica ao laboratório.',
    faixa: ['Componentes em detalhe', 'Conexões lado a lado', 'Etapas de laboratório', '50 mapas para o celular'],
    pergunta: 'Transfer, análogo ou pilar?',
    convite: 'Veja onde cada peça entra.',
    contexto: 'Os nomes ficam mais fáceis de lembrar quando você reconhece a peça na boca, na moldagem e no modelo de trabalho. Use os mapas para seguir uma reabilitação desde o planejamento até a instalação.',
    exemplos: [
      ['COMPONENTES', 'Como diferenciar o transfer do análogo?', 'Acompanhe o registro da posição do implante e depois localize a peça correspondente no modelo de trabalho.'],
      ['CONEXÕES', 'O que muda entre hexágono externo, interno e cone Morse?', 'Observe as interfaces em corte e compare a geometria de cada encaixe no quadro de conexões.'],
      ['TIPOS DE PRÓTESE', 'Como distinguir protocolo e overdenture?', 'Compare os esquemas das duas arcadas e observe as diferenças de retenção e de apoio nas ilustrações.']
    ],
    leitura: {
      pagina: 3, modulo: '01 · FUNDAMENTOS',
      titulo: 'Da coroa ao implante,', foco: 'uma peça de cada vez.',
      texto: 'Na prancha 02, as peças aparecem separadas e em conjunto. Amplie o desenho para acompanhar a montagem ilustrada.',
      passos: [
        ['Comece pela coroa', 'Siga as linhas da legenda e procure o parafuso e o pilar no desenho central.'],
        ['Reconheça cada encaixe', 'Compare a posição das peças separadas com os quatro quadros da lateral direita.'],
        ['Reconstrua o conjunto', 'Esconda as legendas e tente explicar a função de cada componente. Volte à faixa inferior para revisar a sequência.']
      ]
    },
    sumario: 'Da escolha dos componentes à revisão final',
    modulos: [
      [10, 'Fundamentos da reabilitação', 'Implante, pilar, coroa, espaço protético, perfil de emergência e planejamento reverso.'],
      [20, 'Componentes protéticos', 'Cicatrizador, transfer, análogo, pilares, UCLA, Ti-base e parafuso protético.'],
      [30, 'Conexões dos implantes', 'Hexágono externo, hexágono interno e cone Morse em cortes e quadros comparativos.'],
      [40, 'Tipos de prótese', 'Unitárias, múltiplas, totais, protocolo e overdenture. Retenção cimentada e parafusada.'],
      [50, 'Planejamento protético', 'Posição tridimensional, espaço disponível, estética e regiões anterior e posterior.'],
      [60, 'Moldagem sobre implantes', 'Moldeira aberta e fechada, tipos de transfer e registro da posição dos implantes.'],
      [70, 'Provisórios e tecidos', 'Contorno cervical, condicionamento tecidual e formação do perfil de emergência.'],
      [80, 'Etapas clínicas', 'Planejamento, registro oclusal, prova da prótese, ajustes e instalação.'],
      [90, 'Laboratório e fluxo digital', 'Modelo de trabalho, máscara gengival, enceramento, escaneamento e scanbody.'],
      [100, 'Oclusão e distribuição de forças', 'Contatos oclusais, forças axiais e laterais, cantilever e sobrecarga.'],
      [110, 'Erros e complicações', 'Afrouxamento de parafusos, fraturas, perda de retenção e adaptação protética.'],
      [120, 'Revisão e consulta rápida', 'Resumos de conexões e moldagens, fluxos de reabilitação e glossário ilustrado.']
    ],
    amostras: [
      [3, 'Partes da reabilitação'], [4, 'Implante, pilar e prótese'],
      [6, 'Planejamento reverso'], [12, 'Componentes protéticos'],
      [14, 'Transfer de moldagem'], [19, 'Ti-base'],
      [21, 'Conexão dos componentes'], [33, 'Prótese unitária'],
      [36, 'Prótese tipo protocolo'], [37, 'Overdenture'],
      [40, 'Cimentada e parafusada'], [55, 'Moldeira aberta e fechada'],
      [66, 'Perfil de emergência'], [76, 'Moldagem ou escaneamento'],
      [88, 'Scanbody'], [93, 'Distribuição de forças']
    ],
    bonus: [
      ['Atlas Visual de Erros e Complicações Protéticas', '30 mapas', 'Compare ilustrações de adaptação, retenção e sobrecarga com quadros que organizam os fatores associados a cada problema.', [[2, 'Afrouxamento do parafuso'], [8, 'Sobrecarga mecânica']]],
      ['Guia Visual de Componentes Protéticos', '30 mapas', 'Reconheça cicatrizadores, transfers, análogos e pilares pela forma e pelo lugar que ocupam em cada etapa.', [[2, 'Mapa geral dos componentes'], [5, 'Sequência dos componentes']]],
      ['50 Mapas de Bolso de Prótese sobre Implantes', '50 mapas', 'Leve os esquemas de peças, conexões e sequências de trabalho no celular para consultar entre as aulas.', [[2, 'Visão geral'], [8, 'Plataforma do implante']]]
    ]
  }
};
