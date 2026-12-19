/* 12 templates com paleta, tipo e amostra. Sem nomes de pessoas. */
;(function (root) {
  const M = root.Maquina || (root.Maquina = {})

  M.FONTS = [
    { id: "Inter", label: "Inter", stack: "Inter, 'Segoe UI', sans-serif" },
    { id: "Plus Jakarta Sans", label: "Plus Jakarta Sans", stack: "'Plus Jakarta Sans', Inter, sans-serif" },
    { id: "Anton", label: "Anton", stack: "Anton, Impact, 'Arial Narrow', sans-serif" },
    { id: "Bebas Neue", label: "Bebas Neue", stack: "'Bebas Neue', Impact, sans-serif" },
    { id: "Instrument Serif", label: "Instrument Serif", stack: "'Instrument Serif', Georgia, serif" },
    { id: "Playfair Display", label: "Playfair Display", stack: "'Playfair Display', Georgia, serif" },
    { id: "Space Grotesk", label: "Space Grotesk", stack: "'Space Grotesk', Inter, sans-serif" },
    { id: "Caveat", label: "Caveat", stack: "Caveat, 'Segoe Script', cursive" },
    { id: "Archivo Black", label: "Archivo Black", stack: "'Archivo Black', Impact, sans-serif" },
  ]

  M.fontStack = function fontStack(id) {
    const found = M.FONTS.find((font) => font.id === id)
    return found ? found.stack : "Inter, 'Segoe UI', sans-serif"
  }

  M.textStyle = function textStyle(partial) {
    return Object.assign(
      {
        font: "Inter",
        bold: true,
        italic: false,
        upper: false,
        align: "left",
        size: 72,
        lineHeight: 0.98,
        tracking: -1.2,
        color: "",
        customColor: false,
      },
      partial || {}
    )
  }

  M.RATIOS = {
    "4:5": { w: 1080, h: 1350, label: "4:5 (1080×1350)" },
    "1:1": { w: 1080, h: 1080, label: "1:1 (1080×1080)" },
    "9:16": { w: 1080, h: 1920, label: "9:16 (1080×1920)" },
  }

  M.GALLERY = [
    { src: "../assets/vertice-cover.webp", alt: "Interior claro com luz quente" },
    { src: "../assets/dittu-cover.webp", alt: "Cena escura com brilho verde" },
    { src: "../assets/mila-cover.webp", alt: "Colagem de lifestyle" },
    { src: "../assets/medicos-cover.webp", alt: "Editorial de clínica" },
    { src: "../assets/dentistas-cover.webp", alt: "Clínica clara" },
    { src: "../assets/imobiliaria-cover.webp", alt: "Ambiente de alto padrão" },
    { src: "../assets/personal-cover.webp", alt: "Cena de treino" },
    { src: "../assets/fisio-cover.webp", alt: "Editorial orgânico" },
    { src: "../assets/manicures-cover.webp", alt: "Colagem colorida" },
    { src: "../assets/estetica-cover.webp", alt: "Retrato de rotina de pele" },
    { src: "../assets/cabelo-cover.webp", alt: "Retrato de salão" },
  ]

  M.CATEGORIES = [
    "TODOS OS TEMAS",
    "Capas Editoriais",
    "Editorial",
    "Dark & Luxo",
    "Colagem & Pop",
    "Saúde & Clínico",
    "Minimal & Threads",
    "Técnico & Tech",
  ]

  function stylePack(headline, body) {
    return {
      cover: { headline: M.textStyle(headline), body: M.textStyle(body) },
      point: {
        headline: M.textStyle(Object.assign({}, headline, { size: Math.round(headline.size * 0.86) })),
        body: M.textStyle(body),
      },
      cta: {
        headline: M.textStyle(Object.assign({}, headline, { size: Math.round(headline.size * 0.9) })),
        body: M.textStyle(body),
      },
    }
  }

  M.TEMPLATES = [
    {
      id: "editorial-impacto",
      code: "01",
      name: "IMPACTO CONDENSADO",
      category: "Capas Editoriais",
      keywords: "anton condensado capa impacto caixa alta",
      scene: "impacto",
      texture: "none",
      overlay: "none",
      overlayOpacity: 1,
      frame: "full",
      noSwipe: true,
      prompt: "O método que transforma um perfil em atenção",
      layout: { headline: { w: 90 }, gradient: 1 },
      palettes: {
        dark: { bg: "#050505", bg2: "#1a120f", text: "#FFFFFF", muted: "rgba(255,255,255,.8)", accent: "#F04E23", accent2: "#FFFFFF", card: "#111111", ink: "#FFFFFF", line: "rgba(255,255,255,.2)" },
        light: { bg: "#F7F3EE", bg2: "#E7D7C8", text: "#111111", muted: "rgba(17,17,17,.7)", accent: "#F04E23", accent2: "#111111", card: "#FFFFFF", ink: "#111111", line: "rgba(17,17,17,.12)" },
      },
      styles: stylePack(
        { font: "Anton", size: 78, upper: true, align: "center", tracking: -0.8, lineHeight: 0.96, weight: 700 },
        { font: "Inter", size: 26, bold: false, align: "center", tracking: 0, lineHeight: 1.3, weight: 500 }
      ),
      sampleBrand: { name: "Estúdio Norte", handle: "@seuhandle", tag: "Atenção • Método • Conteúdo" },
      sample: [
        { role: "cover", kicker: "01", headline: "O único método que transforma *seu perfil* em uma máquina de atenção", highlight: "perfil", body: "" },
        { role: "point", kicker: "02", headline: "O gancho decide se a pessoa *fica* ou passa", highlight: "fica", body: "Os dois primeiros segundos carregam a promessa inteira." },
        { role: "cta", kicker: "08", headline: "Salva este guia e aplica no *próximo post*", highlight: "próximo", body: "Um tema. Uma tese. Uma chamada." },
      ],
    },
    {
      id: "editorial-esquerda",
      code: "02",
      name: "EDITORIAL ESQUERDA",
      category: "Capas Editoriais",
      keywords: "eyebrow esquerda editorial bastidores",
      scene: "bastidor",
      texture: "none",
      overlay: "none",
      overlayOpacity: 1,
      frame: "full",
      noSwipe: true,
      prompt: "O que muda quando o conteúdo deixa de ser improviso",
      layout: { headline: { w: 86 }, gradient: 1 },
      chrome: { eyebrow: "Por dentro dos bastidores" },
      palettes: {
        dark: { bg: "#050505", bg2: "#2a211c", text: "#FFFFFF", muted: "rgba(255,255,255,.78)", accent: "#F04E23", accent2: "#FFFFFF", card: "#111", ink: "#FFFFFF", line: "rgba(240,78,35,.8)" },
        light: { bg: "#F6F1EA", bg2: "#E6D5C6", text: "#161616", muted: "rgba(22,22,22,.7)", accent: "#F04E23", accent2: "#161616", card: "#fff", ink: "#161616", line: "rgba(240,78,35,.8)" },
      },
      styles: stylePack(
        { font: "Inter", size: 64, upper: false, align: "left", tracking: -1.9, lineHeight: 1.08, weight: 800 },
        { font: "Inter", size: 26, bold: false, align: "left", tracking: 0, lineHeight: 1.35, weight: 500 }
      ),
      sampleBrand: { name: "Banca Clara", handle: "@seuhandle", tag: "Bastidores • Edição • Roteiro" },
      sample: [
        { role: "cover", kicker: "01", headline: "O que muda quando o conteúdo deixa de ser *improviso*", highlight: "improviso", body: "" },
        { role: "point", kicker: "02", headline: "A primeira linha faz o trabalho da *capa*", highlight: "capa", body: "Se ela não promete uma virada, o resto não é lido." },
        { role: "cta", kicker: "08", headline: "Leva este mapa para a *próxima pauta*", highlight: "próxima", body: "Salva e usa como roteiro da semana." },
      ],
    },
    {
      id: "editorial-split",
      code: "03",
      name: "SPLIT DUPLO + BASE PRETA",
      category: "Capas Editoriais",
      keywords: "split duas fotos pill base preta",
      scene: "splitL",
      texture: "none",
      overlay: "none",
      overlayOpacity: 0,
      frame: "split",
      noSwipe: true,
      prompt: "As ferramentas mudam e o critério de edição continua",
      layout: { headline: { w: 88 }, split: { height: 60, cut: 50 }, gradient: 1 },
      chrome: { pill: "IA e ferramentas" },
      palettes: {
        dark: { bg: "#000000", bg2: "#1c2430", text: "#FFFFFF", muted: "rgba(255,255,255,.75)", accent: "#F04E23", accent2: "#FFFFFF", card: "#000", ink: "#FFFFFF", line: "rgba(255,255,255,.7)" },
        light: { bg: "#111111", bg2: "#e7d7c4", text: "#FFFFFF", muted: "rgba(255,255,255,.75)", accent: "#F04E23", accent2: "#fff", card: "#000", ink: "#fff", line: "rgba(255,255,255,.7)" },
      },
      styles: stylePack(
        { font: "Inter", size: 54, upper: false, align: "left", tracking: -1.6, lineHeight: 1.08, weight: 800 },
        { font: "Inter", size: 24, bold: false, align: "left", tracking: 0, lineHeight: 1.35, weight: 500 }
      ),
      sampleBrand: { name: "Oficina Norte", handle: "@seuhandle", tag: "IA • Ferramentas • Critério" },
      sample: [
        { role: "cover", kicker: "01", headline: "As ferramentas mudam. O critério de *edição* continua seu.", highlight: "edição", body: "" },
        { role: "point", kicker: "02", headline: "Um fluxo curto vence a *lista infinita*", highlight: "lista", body: "Três passos cabem na semana. Trinta, não." },
        { role: "cta", kicker: "08", headline: "Fecha o sistema e *publica*", highlight: "publica", body: "Salva o mapa e roda no próximo tema." },
      ],
    },
    {
      id: "editorial-card-claro",
      code: "04",
      name: "CARD FLUTUANTE CLARO",
      category: "Capas Editoriais",
      keywords: "card flutuante claro creme estudo",
      scene: "claro",
      texture: "none",
      overlay: "none",
      overlayOpacity: 0.2,
      frame: "card",
      noSwipe: true,
      prompt: "O estudo que mostra onde a atenção realmente para",
      layout: { card: { w: 90, radius: 28, pad: 36 }, gradient: 1 },
      chrome: { category: "ESTUDO DE CASO", cardColor: "#F5F3EE", divider: true },
      palettes: {
        light: { bg: "#E7E1D8", bg2: "#F3EFE8", text: "#111111", muted: "#5c564e", accent: "#F04E23", accent2: "#111111", card: "#F5F3EE", ink: "#111111", line: "rgba(17,17,17,.12)" },
        dark: { bg: "#1a1816", bg2: "#2a2622", text: "#F5F3EE", muted: "rgba(245,243,238,.7)", accent: "#F04E23", accent2: "#F5F3EE", card: "#F5F3EE", ink: "#111111", line: "rgba(17,17,17,.12)" },
      },
      styles: stylePack(
        { font: "Inter", size: 48, upper: false, align: "left", tracking: -1.4, lineHeight: 1.08, weight: 800 },
        { font: "Inter", size: 22, bold: false, align: "left", tracking: 0, lineHeight: 1.35, weight: 500 }
      ),
      sampleBrand: { name: "Ateliê Estudo", handle: "@seuhandle", tag: "Estudo • Atenção • Caso" },
      sample: [
        { role: "cover", kicker: "01", headline: "O estudo que mostra onde a atenção *realmente* para", highlight: "realmente", body: "" },
        { role: "point", kicker: "02", headline: "Um exemplo concreto vale mais que o *conceito*", highlight: "conceito", body: "A cena convence. O abstrato só apresenta." },
        { role: "cta", kicker: "08", headline: "Aplica o mesmo recorte no *seu tema*", highlight: "seu", body: "Salva o card e troca só a frase." },
      ],
    },
    {
      id: "dark-glow",
      code: "01",
      name: "DARK GLOW",
      category: "Dark & Luxo",
      keywords: "escuro glow esmeralda dourado serif",
      scene: "glow",
      texture: "noise",
      overlay: "bottom",
      overlayOpacity: 0.62,
      frame: "full",
      prompt: "6 mitos de suplemento que travam o resultado",
      palettes: {
        dark: { bg: "#07110E", bg2: "#12382C", text: "#F4F1EA", muted: "rgba(244,241,234,.74)", accent: "#3DDC97", accent2: "#E0C27A", card: "rgba(8,16,13,.72)", ink: "#07110E", line: "rgba(224,194,122,.7)" },
        light: { bg: "#F4F7F2", bg2: "#D7E8DC", text: "#10211A", muted: "rgba(16,33,26,.7)", accent: "#0E8F5B", accent2: "#A6843C", card: "rgba(255,255,255,.8)", ink: "#10211A", line: "rgba(166,132,60,.7)" },
      },
      styles: stylePack(
        { font: "Anton", size: 92, upper: true, tracking: 0.4, lineHeight: 0.92, align: "left" },
        { font: "Instrument Serif", size: 32, bold: false, italic: true, tracking: 0, lineHeight: 1.25 }
      ),
      sampleBrand: { name: "Laboratório Norte", handle: "@lab.norte", tag: "Ciência • Hábito • Resultado" },
      sample: [
        { role: "cover", kicker: "01", headline: "Mitos que travam o seu resultado", highlight: "travam", body: "O terceiro é o que faz a rotina parecer inútil." },
        { role: "point", kicker: "02", headline: "Mais cápsula não é mais efeito", highlight: "cápsula", body: "Dose sem contexto vira gasto. O corpo responde ao que cabe na rotina." },
        { role: "cta", kicker: "08", headline: "Leva o guia para a próxima consulta", highlight: "guia", body: "Salva e manda para quem decide o protocolo com você." },
      ],
    },
    {
      id: "editorial-claro",
      code: "02",
      name: "EDITORIAL CLARO",
      category: "Editorial",
      keywords: "creme terracota revista serif claro",
      scene: "interior",
      texture: "grid",
      overlay: "none",
      overlayOpacity: 0,
      frame: "window",
      prompt: "5 erros de iluminação que destroem seu ambiente",
      palettes: {
        light: { bg: "#F6F1E8", bg2: "#E7D3C4", text: "#1A1614", muted: "rgba(26,22,20,.68)", accent: "#C4623A", accent2: "#8C4A32", card: "#FFFCF8", ink: "#1A1614", line: "rgba(196,98,58,.55)" },
        dark: { bg: "#1C1613", bg2: "#3A2A24", text: "#F6F1E8", muted: "rgba(246,241,232,.72)", accent: "#E08A62", accent2: "#C4A484", card: "#2A211C", ink: "#F6F1E8", line: "rgba(224,138,98,.55)" },
      },
      styles: stylePack(
        { font: "Playfair Display", size: 78, bold: true, tracking: -1.4, lineHeight: 0.96 },
        { font: "Inter", size: 28, bold: false, tracking: 0, lineHeight: 1.35 }
      ),
      sampleBrand: { name: "Ateliê Lume", handle: "@atelie.lume", tag: "Arquitetura • Luz • Espaço" },
      sample: [
        { role: "cover", kicker: "01", headline: "A luz que transforma o ambiente", highlight: "transforma", body: "Projeto caro com luz errada parece comum." },
        { role: "point", kicker: "02", headline: "Um ponto só achata a parede", highlight: "achata", body: "A textura some quando tudo vem do centro do teto." },
        { role: "cta", kicker: "08", headline: "Quer a luz certa no próximo cômodo?", highlight: "certa", body: "Salva o guia e leva na conversa com o escritório." },
      ],
    },
    {
      id: "colagem-pop",
      code: "03",
      name: "COLAGEM EDITORIAL POP",
      category: "Colagem & Pop",
      keywords: "papel sticker moldura pop caderno",
      scene: "pop",
      texture: "noise",
      overlay: "none",
      overlayOpacity: 0,
      frame: "tilt",
      prompt: "5 hábitos de uma rotina leve que cabe na semana",
      palettes: {
        light: { bg: "#F3E7D4", bg2: "#F2C14E", text: "#161616", muted: "rgba(22,22,22,.72)", accent: "#E8421A", accent2: "#2046D4", card: "#FFFDF8", ink: "#161616", line: "#161616" },
        dark: { bg: "#1A120E", bg2: "#E8421A", text: "#FFF6EA", muted: "rgba(255,246,234,.75)", accent: "#F2C14E", accent2: "#7EB6FF", card: "#2A1C16", ink: "#FFF6EA", line: "#F2C14E" },
      },
      styles: stylePack(
        { font: "Archivo Black", size: 74, upper: true, tracking: -1, lineHeight: 0.9 },
        { font: "Caveat", size: 40, bold: true, tracking: 0, lineHeight: 1.05 }
      ),
      sampleBrand: { name: "Casa Calma", handle: "@casa.calma", tag: "Rotina • Cor • Presença" },
      sample: [
        { role: "cover", kicker: "01", headline: "Rotina leve com cor alta", highlight: "leve", body: "O dia cabe. A estética também." },
        { role: "point", kicker: "02", headline: "Um bloco curto vale mais que a lista infinita", highlight: "curto", body: "Vinte minutos feitos vencem o plano que ninguém abre." },
        { role: "cta", kicker: "08", headline: "Cola este plano na semana", highlight: "semana", body: "Salva e escolhe um bloco para começar amanhã." },
      ],
    },
    {
      id: "chapado",
      code: "04",
      name: "FUNDO CHAPADO RECORTE",
      category: "Editorial",
      keywords: "chapado recorte card flutuante contraste",
      scene: "cutout",
      texture: "none",
      overlay: "none",
      overlayOpacity: 0,
      frame: "card",
      prompt: "4 recortes de mensagem que fazem o post parar o dedo",
      palettes: {
        light: { bg: "#E8421A", bg2: "#FFD9CC", text: "#161616", muted: "rgba(255,255,255,.88)", accent: "#161616", accent2: "#FFF4EC", card: "#FFF8F3", ink: "#161616", line: "#161616" },
        dark: { bg: "#111111", bg2: "#E8421A", text: "#FBF8F3", muted: "rgba(251,248,243,.78)", accent: "#E8421A", accent2: "#FBF8F3", card: "#FBF8F3", ink: "#111111", line: "#E8421A" },
      },
      styles: stylePack(
        { font: "Anton", size: 64, upper: true, tracking: 0, lineHeight: 0.92 },
        { font: "Inter", size: 28, bold: false, tracking: 0, lineHeight: 1.3 }
      ),
      sampleBrand: { name: "Estúdio Recorte", handle: "@estudio.recorte", tag: "Mensagem • Forma • Impacto" },
      sample: [
        { role: "cover", kicker: "01", headline: "Recorte o fundo. Deixe o recado.", highlight: "recado", body: "Uma cor só. Um card. Uma frase que cabe na tela." },
        { role: "point", kicker: "02", headline: "O card flutua, o texto encosta", highlight: "flutua", body: "A sobreposição é o que separa um aviso de um anúncio." },
        { role: "cta", kicker: "08", headline: "Monta o próximo no mesmo corte", highlight: "corte", body: "Salva o formato e troca só a frase." },
      ],
    },
    {
      id: "clinico",
      code: "05",
      name: "EDITORIAL CLÍNICO",
      category: "Saúde & Clínico",
      keywords: "medico saude clinico petroleo sobrio",
      scene: "clinic",
      texture: "none",
      overlay: "none",
      overlayOpacity: 0,
      frame: "soft",
      prompt: "5 sinais de que a rotina pediu uma pausa clínica",
      palettes: {
        light: { bg: "#F4F7F6", bg2: "#D5E2E4", text: "#16323A", muted: "rgba(22,50,58,.7)", accent: "#1F4E5F", accent2: "#8AA8AE", card: "#FFFFFF", ink: "#16323A", line: "rgba(31,78,95,.35)" },
        dark: { bg: "#102126", bg2: "#1C3A42", text: "#E7F0F1", muted: "rgba(231,240,241,.72)", accent: "#8EC4CE", accent2: "#D5E2E4", card: "#183036", ink: "#E7F0F1", line: "rgba(142,196,206,.4)" },
      },
      styles: stylePack(
        { font: "Instrument Serif", size: 76, bold: false, tracking: -1, lineHeight: 1.02 },
        { font: "Inter", size: 28, bold: false, tracking: 0, lineHeight: 1.4 }
      ),
      sampleBrand: { name: "Clínica Nébula", handle: "@clinica.nebula", tag: "Saúde • Clareza • Conduta" },
      sample: [
        { role: "cover", kicker: "01", headline: "Sinais de que o corpo pediu pausa", highlight: "pausa", body: "Autoridade calma. Sem promessa milagrosa." },
        { role: "point", kicker: "02", headline: "Cansaço que não passa no fim de semana", highlight: "Cansaço", body: "Quando o descanso curto não devolve o ritmo, vale investigar." },
        { role: "cta", kicker: "08", headline: "Leva estas perguntas na consulta", highlight: "perguntas", body: "Salva o carrossel e usa como roteiro, não como diagnóstico." },
      ],
    },
    {
      id: "clean-luxury",
      code: "06",
      name: "CLEAN LUXURY",
      category: "Dark & Luxo",
      keywords: "marfim ouro boutique odonto estetica",
      scene: "ivory",
      texture: "none",
      overlay: "light",
      overlayOpacity: 0.18,
      frame: "inset",
      prompt: "4 cuidados de estética dental que sustentam o sorriso",
      palettes: {
        light: { bg: "#F7F3EA", bg2: "#E7D7B8", text: "#2A241C", muted: "rgba(42,36,28,.68)", accent: "#B68B4C", accent2: "#E7D7B8", card: "rgba(255,252,247,.86)", ink: "#2A241C", line: "rgba(182,139,76,.7)" },
        dark: { bg: "#1A1713", bg2: "#3A3124", text: "#F7F3EA", muted: "rgba(247,243,234,.72)", accent: "#E0C27A", accent2: "#8C7350", card: "rgba(28,24,20,.8)", ink: "#F7F3EA", line: "rgba(224,194,122,.65)" },
      },
      styles: stylePack(
        { font: "Playfair Display", size: 70, align: "center", tracking: -1, lineHeight: 1.02 },
        { font: "Inter", size: 26, bold: false, align: "center", tracking: 0.2, lineHeight: 1.4 }
      ),
      sampleBrand: { name: "Clínica Aura", handle: "@clinica.aura", tag: "Estética • Cuidado • Detalhe" },
      sample: [
        { role: "cover", kicker: "01", headline: "O branco que parece boutique", highlight: "boutique", body: "Menos ruído. Mais matéria e luz." },
        { role: "point", kicker: "02", headline: "O brilho vem do cuidado, não do filtro", highlight: "cuidado", body: "Superfície limpa, tom honesto, promessa pequena." },
        { role: "cta", kicker: "08", headline: "Agenda uma avaliação sem pressa", highlight: "avaliação", body: "Salva e manda para quem cuida do sorriso com você." },
      ],
    },
    {
      id: "luxo-escuro",
      code: "07",
      name: "LUXO ESCURO",
      category: "Dark & Luxo",
      keywords: "preto dourado numero imovel alto padrao",
      scene: "skyline",
      texture: "noise",
      overlay: "full-dark",
      overlayOpacity: 0.28,
      frame: "strip",
      prompt: "5 sinais de um imóvel de alto padrão bem apresentado",
      palettes: {
        dark: { bg: "#0C0C0C", bg2: "#2A2418", text: "#F7F1E4", muted: "rgba(247,241,228,.72)", accent: "#FFC24A", accent2: "#C9A15B", card: "#161616", ink: "#0C0C0C", line: "rgba(255,194,74,.8)" },
        light: { bg: "#F6F1E4", bg2: "#E6D3A4", text: "#16130E", muted: "rgba(22,19,14,.68)", accent: "#A67C2D", accent2: "#16130E", card: "#FFFCF6", ink: "#16130E", line: "rgba(166,124,45,.7)" },
      },
      styles: stylePack(
        { font: "Bebas Neue", size: 96, upper: true, tracking: 1, lineHeight: 0.9 },
        { font: "Inter", size: 26, bold: false, tracking: 0.3, lineHeight: 1.35 }
      ),
      sampleBrand: { name: "Casa Norte", handle: "@casa.norte", tag: "Imóveis • Alto padrão • Guia" },
      sample: [
        { role: "cover", kicker: "01", headline: "Alto padrão começa no primeiro frame", highlight: "padrão", body: "Número grande. Pouca frase. Muito critério." },
        { role: "point", kicker: "02", headline: "A luz do fim da tarde vende a planta", highlight: "tarde", body: "Mostra o cômodo na hora em que ele parece morável." },
        { role: "cta", kicker: "08", headline: "Pede a seleção da semana", highlight: "seleção", body: "Salva e chama no direct com o tipo de planta." },
      ],
    },
    {
      id: "dark-sport",
      code: "08",
      name: "DARK SPORT",
      category: "Dark & Luxo",
      keywords: "fitness contraste condensada treino personal",
      scene: "sport",
      texture: "halftone",
      overlay: "bottom",
      overlayOpacity: 0.5,
      frame: "full",
      prompt: "5 erros de treino que desperdiçam a semana",
      palettes: {
        dark: { bg: "#070707", bg2: "#D6FF3F", text: "#F4F4F4", muted: "rgba(244,244,244,.74)", accent: "#D6FF3F", accent2: "#F4F4F4", card: "#111111", ink: "#070707", line: "#D6FF3F" },
        light: { bg: "#F4F6EE", bg2: "#D6FF3F", text: "#111111", muted: "rgba(17,17,17,.7)", accent: "#5C7A00", accent2: "#111111", card: "#FFFFFF", ink: "#111111", line: "#111111" },
      },
      styles: stylePack(
        { font: "Anton", size: 88, upper: true, tracking: -0.4, lineHeight: 0.9 },
        { font: "Inter", size: 28, bold: true, tracking: 0, lineHeight: 1.25 }
      ),
      sampleBrand: { name: "Norte Performance", handle: "@norte.performance", tag: "Treino • Método • Semana" },
      sample: [
        { role: "cover", kicker: "01", headline: "Treino que cabe na semana", highlight: "cabe", body: "Intensidade sem plano é só cansaço." },
        { role: "point", kicker: "02", headline: "Volume alto com técnica frouxa", highlight: "frouxa", body: "Repetição extra não corrige o movimento que dói." },
        { role: "cta", kicker: "08", headline: "Monta a semana com método", highlight: "método", body: "Salva e leva na próxima sessão." },
      ],
    },
    {
      id: "botanico",
      code: "09",
      name: "BOTÂNICO GLASS",
      category: "Saúde & Clínico",
      keywords: "salvia glass bem estar estetica pele",
      scene: "botanical",
      texture: "none",
      overlay: "none",
      overlayOpacity: 0,
      frame: "glass",
      prompt: "4 passos da rotina facial na ordem certa",
      palettes: {
        light: { bg: "#E4EFE4", bg2: "#F7F3EA", text: "#1C2B22", muted: "rgba(28,43,34,.7)", accent: "#2F6B45", accent2: "#C4A574", card: "rgba(255,255,255,.62)", ink: "#1C2B22", line: "rgba(255,255,255,.8)" },
        dark: { bg: "#14211A", bg2: "#2C4636", text: "#F3F7F1", muted: "rgba(243,247,241,.74)", accent: "#B7E0C2", accent2: "#E0C27A", card: "rgba(20,33,26,.55)", ink: "#F3F7F1", line: "rgba(255,255,255,.28)" },
      },
      styles: stylePack(
        { font: "Instrument Serif", size: 70, italic: false, tracking: -1, lineHeight: 1.02 },
        { font: "Inter", size: 26, bold: false, tracking: 0, lineHeight: 1.4 }
      ),
      sampleBrand: { name: "Casa Botânica", handle: "@casa.botanica", tag: "Pele • Calma • Ordem" },
      sample: [
        { role: "cover", kicker: "01", headline: "A ordem certa da rotina", highlight: "certa", body: "Camada fora de hora anula a anterior." },
        { role: "point", kicker: "02", headline: "Limpar antes de tratar", highlight: "Limpar", body: "Ativo em pele suja não chega onde precisa." },
        { role: "cta", kicker: "08", headline: "Salva a ordem e repete 14 dias", highlight: "ordem", body: "Consistência curta vence a prateleira cheia." },
      ],
    },
    {
      id: "fashion",
      code: "10",
      name: "REVISTA FASHION",
      category: "Editorial",
      keywords: "revista moda beleza masthead capa",
      scene: "fashion",
      texture: "none",
      overlay: "bottom",
      overlayOpacity: 0.45,
      frame: "mast",
      prompt: "5 ajustes de salão que mudam a foto do cabelo",
      palettes: {
        dark: { bg: "#141414", bg2: "#C8B48A", text: "#F6F1E8", muted: "rgba(246,241,232,.75)", accent: "#E7D3B0", accent2: "#F6F1E8", card: "#101010", ink: "#141414", line: "rgba(231,211,176,.7)" },
        light: { bg: "#F7F2EA", bg2: "#1A1A1A", text: "#161616", muted: "rgba(22,22,22,.68)", accent: "#8C7352", accent2: "#161616", card: "#FFFFFF", ink: "#161616", line: "rgba(22,22,22,.4)" },
      },
      styles: stylePack(
        { font: "Playfair Display", size: 76, italic: true, align: "left", tracking: -1.2, lineHeight: 0.98 },
        { font: "Inter", size: 24, bold: false, tracking: 0.4, lineHeight: 1.35 }
      ),
      sampleBrand: { name: "Ateliê Linha", handle: "@atelie.linha", tag: "Cabelo • Revista • Salão" },
      sample: [
        { role: "cover", kicker: "Nº 12", headline: "Capa de revista, rotina real", highlight: "revista", body: "Grafite, champagne e uma frase só." },
        { role: "point", kicker: "02", headline: "A luz lateral revela o corte", highlight: "lateral", body: "Flash de frente achata o volume que o salão construiu." },
        { role: "cta", kicker: "08", headline: "Marca o próximo horário com referência", highlight: "referência", body: "Salva a capa e leva na cadeira." },
      ],
    },
    {
      id: "threads",
      code: "11",
      name: "TWITTER / THREADS MINIMAL",
      category: "Minimal & Threads",
      keywords: "thread post minimal retenção card",
      scene: "none",
      texture: "none",
      overlay: "none",
      overlayOpacity: 0,
      frame: "thread",
      noSwipe: true,
      prompt: "5 frases curtas para um post de alta retenção",
      palettes: {
        light: { bg: "#FBF8F3", bg2: "#FFFFFF", text: "#141414", muted: "rgba(20,20,20,.62)", accent: "#E8421A", accent2: "#141414", card: "#FFFFFF", ink: "#141414", line: "#E7E1D8" },
        dark: { bg: "#111111", bg2: "#1C1C1C", text: "#F5F5F5", muted: "rgba(245,245,245,.66)", accent: "#FF6A3D", accent2: "#F5F5F5", card: "#1A1A1A", ink: "#F5F5F5", line: "#2C2C2C" },
      },
      styles: stylePack(
        { font: "Inter", size: 46, bold: true, upper: false, tracking: -0.8, lineHeight: 1.18 },
        { font: "Inter", size: 30, bold: false, tracking: -0.2, lineHeight: 1.35 }
      ),
      sampleBrand: { name: "Banca Norte", handle: "@banca.norte", tag: "Notas • Clareza • Retenção" },
      sample: [
        { role: "cover", kicker: "Nota", headline: "Você não precisa postar todo dia para ser lembrado", highlight: "lembrado", body: "Uma ideia completa prende mais do que sete ganchos vazios." },
        { role: "point", kicker: "02", headline: "A primeira linha faz o trabalho da capa", highlight: "primeira", body: "Se ela não promete uma virada, o resto não é lido." },
        { role: "cta", kicker: "Fim", headline: "Salva esta nota e escreve a sua em uma frase", highlight: "frase", body: "Sem seta de arrastar. O texto segura sozinho." },
      ],
    },
    {
      id: "blueprint",
      code: "12",
      name: "BLUEPRINT TECH",
      category: "Técnico & Tech",
      keywords: "blueprint grade ciano terminal ia tech",
      scene: "schema",
      texture: "grid",
      overlay: "none",
      overlayOpacity: 0,
      frame: "schema",
      prompt: "6 peças de um sistema de conteúdo com IA",
      palettes: {
        dark: { bg: "#07141C", bg2: "#0E2A33", text: "#D7F7F6", muted: "rgba(215,247,246,.7)", accent: "#5CE1E6", accent2: "#9AA8B5", card: "rgba(8,22,30,.8)", ink: "#07141C", line: "rgba(92,225,230,.45)" },
        light: { bg: "#F4F7F8", bg2: "#D9EEF0", text: "#0E2428", muted: "rgba(14,36,40,.68)", accent: "#0E7490", accent2: "#245560", card: "#FFFFFF", ink: "#0E2428", line: "rgba(14,116,144,.35)" },
      },
      styles: stylePack(
        { font: "Space Grotesk", size: 64, upper: false, tracking: -1.4, lineHeight: 1.02 },
        { font: "Space Grotesk", size: 26, bold: false, tracking: 0, lineHeight: 1.35 }
      ),
      sampleBrand: { name: "Oficina Grade", handle: "@oficina.grade", tag: "IA • Sistema • Negócio" },
      sample: [
        { role: "cover", kicker: "FIG. 01", headline: "O sistema por trás do conteúdo", highlight: "sistema", body: "Grade, rótulo e uma decisão por quadro." },
        { role: "point", kicker: "FIG. 02", headline: "Um prompt sem critério repete o óbvio", highlight: "critério", body: "A máquina acelera. A tese ainda é sua." },
        { role: "cta", kicker: "FIG. 08", headline: "Fecha o fluxo e publica", highlight: "publica", body: "Salva o mapa e roda no próximo tema." },
      ],
    },
  ]

  M.EDITORIAL_SEQUENCE = [
    "cover",
    "contexto-escuro",
    "timeline-laranja",
    "timeline-clara",
    "infografico-passos",
    "claro-midia",
    "contexto-escuro",
    "cta-editorial",
  ]

  M.SLIDE_LAYOUTS = [
    { id: "cover", label: "Capa" },
    { id: "contexto-escuro", label: "Contexto Escuro" },
    { id: "timeline-laranja", label: "Timeline Laranja" },
    { id: "timeline-clara", label: "Linha do Tempo Clara" },
    { id: "infografico-passos", label: "Infográfico 4 Passos" },
    { id: "claro-midia", label: "Card Claro Mídia" },
    { id: "cta-editorial", label: "CTA Final" },
  ]

  M.defaultItems = function defaultItems(layoutId) {
    if (layoutId === "infografico-passos") {
      return [
        { label: "01", text: "Escolha uma tese só" },
        { label: "02", text: "Mostre o dado que prova" },
        { label: "03", text: "Corte o que não serve" },
        { label: "04", text: "Feche com uma ação" },
      ]
    }
    if (layoutId === "timeline-laranja" || layoutId === "timeline-clara") {
      return [
        { label: "2018", text: "O tema ainda era improviso" },
        { label: "2021", text: "O critério virou rotina" },
        { label: "2024", text: "A virada ficou mensurável" },
      ]
    }
    return []
  }

  function editorialRest() {
    return [
      { role: "point", layout: "contexto-escuro", kicker: "02", headline: "O contexto muda quando o *dado* aparece", highlight: "dado", body: "A mídia segura o olhar. A métrica fecha o argumento.", metric: "3 em cada 4 param no primeiro quadro", source: "Fontes: observação editorial" },
      { role: "point", layout: "timeline-laranja", kicker: "03", headline: "A virada cabe em *três marcos*", highlight: "três", body: "", items: M.defaultItems("timeline-laranja") },
      { role: "point", layout: "timeline-clara", kicker: "04", headline: "A linha do tempo mostra a *ordem*", highlight: "ordem", body: "", items: [
        { label: "Começo", text: "O problema aparece sem nome." },
        { label: "Virada", text: "Um critério separa o ruído." },
        { label: "Agora", text: "A sequência segura a leitura." },
      ] },
      { role: "point", layout: "infografico-passos", kicker: "05", headline: "Quatro passos para *aplicar* hoje", highlight: "aplicar", body: "", items: M.defaultItems("infografico-passos") },
      { role: "point", layout: "claro-midia", kicker: "06", headline: "O bastidor prova o *método*", highlight: "método", body: "Mostre a cena real e uma frase curta.", source: "Fontes: bastidor do estúdio" },
      { role: "point", layout: "contexto-escuro", kicker: "07", headline: "A lição prática cabe em uma *frase*", highlight: "frase", body: "Repita a tese com o destaque laranja e pare.", metric: "1 tese. 1 prova. 1 chamada." },
      { role: "cta", layout: "cta-editorial", kicker: "08", headline: "Salva e comenta a palavra *mapa*", highlight: "mapa", body: "Eu te mando o roteiro dos 8 slides.", ctaTone: "dark" },
    ]
  }

  M.TEMPLATES.forEach((template) => {
    if (template.category !== "Capas Editoriais" || !template.sample || !template.sample[0]) return
    const cover = Object.assign({ layout: "cover" }, template.sample[0])
    template.sample = [cover].concat(editorialRest())
  })

  M.templateById = function templateById(id) {
    return M.TEMPLATES.find((template) => template.id === id) || M.TEMPLATES[0]
  }

  M.defaultMedia = function defaultMedia() {
    return {
      src: "",
      blur: 0,
      saturation: 1,
      brightness: 1,
      contrast: 1,
      scale: 1,
      x: 0,
      y: 0,
      opacity: 1,
      padTop: 0,
      padBottom: 0,
      radius: 0,
      kind: "photo",
      motion: "",
      videoUrl: "",
      trimStart: 0,
      clipDuration: 4,
      speed: 1,
      loop: true,
      muted: true,
      videoQuery: "",
    }
  }

  M.resolvePalette = function resolvePalette(project, slide, template) {
    const theme = project.theme === "light" ? "light" : "dark"
    const base = Object.assign({}, template.palettes[theme] || template.palettes.dark)
    if (project.brand && project.brand.lock) {
      if (project.brand.bg) base.bg = project.brand.bg
      if (project.brand.text) base.text = project.brand.text
      if (project.brand.accent) base.accent = project.brand.accent
    }
    if (slide.colors && slide.colors.touched && slide.colors.bg) base.bg = slide.colors.bg
    return base
  }
})(window)
