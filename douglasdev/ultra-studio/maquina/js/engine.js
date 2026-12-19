/* Motor local de carrossel: capa + 6 pontos + CTA. LLM é opcional. */
;(function (root) {
  const M = root.Maquina || (root.Maquina = {})

  function point(headline, highlight, body) {
    return { headline, highlight, body }
  }

  const NICHES = [
    {
      id: "luz",
      keys: ["luz", "iluminação", "iluminacao", "ambiente", "pendente", "luminotecnica", "luminotécnica", "sala", "cômodo", "comodo"],
      coverBody: "O terceiro erro é o que faz a sala parecer menor.",
      hooks: [
        point("A luz errada apaga o ambiente", "apaga", "Projeto caro com luz genérica parece comum."),
        point("Iluminação que vende o espaço", "vende", "Quem entra decide em segundos se o lugar parece caro."),
      ],
      erros: [
        point("Um ponto só no centro do teto", "centro", "A parede fica chapada e a textura do material some."),
        point("Luz fria em madeira quente", "fria", "O cômodo briga com o próprio material."),
        point("Spot em cima do sofá", "sofá", "A sombra no rosto de quem senta mata a conversa."),
        point("Tudo na mesma intensidade", "intensidade", "Sem hierarquia, nada vira foco."),
        point("Esquecer a luz perto do piso", "piso", "O ambiente perde profundidade e parece menor."),
        point("Dimmer nenhum na cena de jantar", "Dimmer", "Uma cena só não serve almoço e jantar."),
      ],
      mitos: [
        point("Mais lâmpada é mais aconchego", "aconchego", "Quantidade sem camada só aumenta o ofuscamento."),
        point("LED branco combina com tudo", "branco", "Temperatura de cor é decisão de projeto, não padrão."),
      ],
      dicas: [
        point("Três camadas: geral, foco e cena", "camadas", "Uma conversa, uma leitura, um jantar."),
        point("Luz na parede, não só no chão", "parede", "Superfície iluminada amplia o cômodo."),
      ],
      passos: [
        point("Marque o que precisa ser visto", "visto", "Mesa, quadro, bancada. O resto apoia."),
        point("Escolha a temperatura antes da peça", "temperatura", "2700K a 3000K segura o tom da casa."),
      ],
      cta: point("Quer a luz certa no próximo cômodo?", "certa", "Salva o guia e leva na conversa com o escritório."),
    },
    {
      id: "pele",
      keys: ["pele", "skincare", "facial", "rotina", "sérum", "serum", "hidrata", "estética", "estetica"],
      coverBody: "Camada fora de hora anula a anterior.",
      hooks: [
        point("A ordem certa muda a rotina", "ordem", "Mais produto não corrige a sequência."),
        point("Pele calma começa no básico", "básico", "Limpar, tratar, selar. O resto é extra."),
      ],
      passos: [
        point("Limpar sem esfoliar todo dia", "Limpar", "A barreira agradece a mão leve."),
        point("Tônico ou bruma para receber o ativo", "ativo", "Pele úmida absorve melhor do que pele seca."),
        point("Tratar um alvo por vez", "alvo", "Mancha, acne ou firmeza. Não os três no mesmo frasco."),
        point("Selar com o que a pele já pede", "Selar", "Oleosa não precisa do mesmo creme da seca."),
        point("Protetor como último passo da manhã", "Protetor", "Ativo sem proteção solar desfaz o mês."),
        point("Repetir 14 dias antes de trocar", "14", "A pele responde ao ritmo, não à prateleira nova."),
      ],
      erros: [
        point("Misturar ácidos no mesmo dia", "ácidos", "Irritação parece resultado. Não é."),
        point("Trocar de sérum toda semana", "semana", "Nenhum ativo mostra trabalho em quatro dias."),
      ],
      dicas: [
        point("Um ativo, uma meta", "meta", "Escreve o objetivo na tampa se precisar."),
        point("Menos etapas de noite", "noite", "O reparo acontece no que você consegue manter."),
      ],
      cta: point("Salva a ordem e repete por 14 dias", "ordem", "Consistência curta vence a gaveta cheia."),
    },
    {
      id: "treino",
      keys: ["treino", "academia", "musculação", "musculacao", "personal", "fitness", "série", "serie", "hipertrofia"],
      coverBody: "Intensidade sem plano é só cansaço.",
      hooks: [
        point("Treino que cabe na semana", "cabe", "O melhor plano é o que você consegue repetir."),
        point("Erro de treino não é falta de suor", "suor", "Suor mede calor. Progresso mede carga e sono."),
      ],
      erros: [
        point("Volume alto com técnica frouxa", "frouxa", "Repetição extra não corrige o movimento que dói."),
        point("Trocar o treino todo domingo", "domingo", "O corpo precisa reconhecer o estímulo."),
        point("Cardio como castigo da dieta", "castigo", "Condicionamento é treino, não penitência."),
        point("Descanso curto demais entre séries", "Descanso", "A série seguinte nasce da anterior."),
        point("Ignorar a semana fácil", "fácil", "Sem deload, a próxima carga não entra."),
        point("Copiar a ficha de outra pessoa", "ficha", "Joelho, agenda e sono não são universais."),
      ],
      mitos: [
        point("Mais série é mais músculo", "músculo", "Recuperação é parte da série, não o intervalo."),
        point("Dor tardia prova que funcionou", "Dor", "Dor mede novidade. Força mede progresso."),
      ],
      dicas: [
        point("Anote carga, repetição e sono", "Anote", "Memória de treino não cabe na cabeça."),
        point("Uma meta por bloco de quatro semanas", "meta", "Força ou condicionamento. Os dois ao mesmo tempo confundem."),
      ],
      cta: point("Monta a próxima semana com método", "método", "Salva e leva na sessão. Ajusta com quem te acompanha."),
    },
    {
      id: "clinica",
      keys: ["clínic", "clinic", "médic", "medic", "saúde", "saude", "sintoma", "consulta", "paciente", "dor"],
      coverBody: "Isto é orientação de leitura, não diagnóstico.",
      hooks: [
        point("Sinais de que vale uma consulta", "consulta", "Autoridade calma. Sem promessa milagrosa."),
        point("O que anotar antes de entrar na sala", "anotar", "Pergunta pronta encurta o caminho."),
      ],
      sinais: [
        point("Cansaço que o fim de semana não devolve", "Cansaço", "Quando o descanso curto não restaura o ritmo, investigue."),
        point("Dor que muda de lugar e de hora", "Dor", "Padrão confuso pede olhar clínico, não palpite."),
        point("Sono que não recupera", "Sono", "Dormir e acordar cansado é dado, não fraqueza."),
        point("Fôlego curto em esforço leve", "Fôlego", "Escada que antes era fácil virou aviso."),
        point("Sede e idas ao banheiro fora do habitual", "Sede", "Mudança de hábito do corpo merece exame, não dieta da moda."),
        point("Sintoma que você já normalizou", "normalizou", "O que virou rotina ainda pode ser tratável."),
      ],
      erros: [
        point("Pesquisar e fechar o caso sozinho", "sozinho", "Busca abre hipótese. Consulta fecha conduta."),
        point("Parar o remédio porque melhorou um dia", "remédio", "Alívio não é o fim do plano."),
      ],
      dicas: [
        point("Leve datas, não só sensações", "datas", "Quando começou importa tanto quanto o que dói."),
        point("Uma queixa principal por visita", "queixa", "A sala rende mais quando o foco é claro."),
      ],
      cta: point("Leva estas perguntas na próxima consulta", "perguntas", "Salva como roteiro. A decisão fica com quem te atende."),
    },
    {
      id: "odonto",
      keys: ["dente", "dental", "odonto", "sorriso", "clareamento", "gengiva"],
      coverBody: "Estética dental é manutenção, não filtro.",
      hooks: [
        point("O branco que parece cuidado", "cuidado", "Brilho de consultório começa na rotina de casa."),
      ],
      dicas: [
        point("Escovar sem pressa nos últimos molares", "molares", "Onde a escova não chega, a cárie chega."),
        point("Fio antes de decidir que está limpo", "Fio", "A superfície da frente engana."),
        point("Clarear só com indicação", "Clarear", "Sensibilidade não é etapa obrigatória."),
        point("Placa de bruxismo não é acessório", "bruxismo", "Dente rachado custa mais que a placa."),
        point("Retorno curto evita retrabalho", "Retorno", "Seis meses cabem melhor do que uma emergência."),
        point("Foto do sorriso com luz de janela", "janela", "Flash de frente mente a cor."),
      ],
      erros: [
        point("Bicarbonato como clareamento", "Bicarbonato", "Abrasão não é brilho."),
      ],
      cta: point("Agenda a avaliação sem pressa", "avaliação", "Salva e combina o que é estético e o que é saúde."),
    },
    {
      id: "imovel",
      keys: ["imóvel", "imovel", "apartamento", "planta", "corretor", "alto padrão", "alto padrao", "decoração", "decoracao"],
      coverBody: "Quem compra decide pela primeira imagem.",
      hooks: [
        point("Alto padrão começa no primeiro frame", "padrão", "Número grande. Pouca frase. Muito critério."),
      ],
      sinais: [
        point("A luz do fim da tarde entra na planta", "tarde", "Mostra o cômodo na hora em que ele parece morável."),
        point("A circulação cabe sem esbarrar", "circulação", "Metragem boa com corredor ruim não se sustenta."),
        point("A vista não depende de filtro", "vista", "Se precisa de céu trocado, a foto está mentindo."),
        point("O material aparece de perto", "material", "Pedra, madeira e metal pedem um quadro só deles."),
        point("A planta responde a uma rotina real", "rotina", "Home office, filhos, visita. A foto tem que caber a vida."),
        point("O condomínio aparece sem virar protagonista", "condomínio", "Lazer apoia. O imóvel é o assunto."),
      ],
      dicas: [
        point("Um cômodo por quadro", "cômodo", "Colagem de cinco ângulos confunde a escala."),
      ],
      cta: point("Pede a seleção com o tipo de planta", "seleção", "Salva e chama dizendo metragem e bairro."),
    },
    {
      id: "unhas",
      keys: ["unha", "manicure", "esmalte", "gel", "nail"],
      coverBody: "Portfólio claro marca mais do que grade cheia.",
      hooks: [point("Cor que combina com a agenda", "agenda", "Tendência passa. Acabamento fica.")],
      dicas: [
        point("Foto com luz lateral, não de ring light", "lateral", "O brilho do gel aparece na quina."),
        point("Uma cor protagonista por post", "cor", "Dez esmaltes no mesmo quadro viram catálogo."),
        point("Mostre o antes só se o depois for honesto", "depois", "Filtro não é alongamento."),
        point("Cuidado da cutícula é o primeiro plano", "cutícula", "Formato sem pele cuidada parece incompleto."),
        point("Duração real na legenda", "Duração", "Prometer um mês e entregar duas semanas cansa a cliente."),
        point("Agenda com horário visível", "Agenda", "O post bonito precisa de um próximo passo."),
      ],
      cta: point("Reserva o horário com a referência salva", "horário", "Manda o quadro e o comprimento que você quer."),
    },
    {
      id: "cabelo",
      keys: ["cabelo", "salão", "salao", "corte", "loiro", "coloração", "coloracao", "mecha"],
      coverBody: "A foto do salão vende o corte antes da cadeira.",
      hooks: [point("Capa de revista, rotina de salão", "revista", "Grafite, champagne e uma frase só.")],
      dicas: [
        point("Luz lateral revela o corte", "lateral", "Flash de frente achata o volume."),
        point("Mostre a nuca e a frente", "nuca", "Corte existe em 360, não só no rosto."),
        point("Cor sob luz de janela", "janela", "LED verde mente o loiro."),
        point("Uma transformação por carrossel", "transformação", "Três loiros juntos parecem tabela."),
        point("O cuidado de casa entra no meio", "cuidado", "Quem sai da cadeira precisa saber lavar."),
        point("Referência da cliente no primeiro quadro", "Referência", "O desejo vem antes do resultado."),
      ],
      cta: point("Marca o horário levando a referência", "referência", "Salva a capa e leva na cadeira."),
    },
    {
      id: "fisio",
      keys: ["fisio", "postura", "lombar", "coluna", "reabilita", "alonga"],
      coverBody: "Alívio rápido sem critério volta na semana seguinte.",
      hooks: [point("Postura não é um lembrete moral", "Postura", "É carga, pausa e um plano que cabe no trabalho.")],
      erros: [
        point("Alongar a dor e ignorar a causa", "causa", "Músculo tenso às vezes está protegendo."),
        point("Treinar a crise como se fosse preguiça", "crise", "Dor aguda pede conduta, não motivação."),
        point("Uma postura perfeita o dia inteiro", "perfeita", "O corpo precisa variar, não congelar."),
        point("Palmilha, cadeira e app ao mesmo tempo", "mesmo", "Muita correção junta vira ruído."),
        point("Parar o exercício quando a dor cede", "cede", "O ganho mora na semana sem sintoma."),
        point("Copiar o alongamento do vídeo genérico", "vídeo", "Joelho e lombar não compartilham a mesma série."),
      ],
      cta: point("Leva a dor descrita em uma frase", "frase", "Onde, quando e o que piora. A avaliação começa aí."),
    },
    {
      id: "conteudo",
      keys: ["conteúdo", "conteudo", "instagram", "carrossel", "post", "retenção", "retencao", "gancho", "cta", "legenda"],
      coverBody: "A terceira frase é a que transforma leitura em ação.",
      hooks: [
        point("O gancho não salva um miolo vazio", "gancho", "Prometer e não entregar ensina a pessoa a passar."),
        point("Uma ideia por carrossel", "ideia", "Sete assuntos parecem completo e não são lidos."),
      ],
      erros: [
        point("Capa que não cabe na frase", "Capa", "Se precisa de legenda para existir, a capa falhou."),
        point("Texto centralizado em bloco único", "bloco", "O olho não acha por onde entrar."),
        point("CTA no meio, antes da prova", "CTA", "Pedir ação cedo parece pressa."),
        point("Tipografia diferente em cada quadro", "Tipografia", "A série perde a sensação de uma peça só."),
        point("Foto sem relação com a frase", "Foto", "Beleza solta não segura argumento."),
        point("Final sem próximo passo", "passo", "Quem leu até o fim merece uma instrução clara."),
      ],
      dicas: [
        point("A primeira linha faz o trabalho da capa", "primeira", "Ela promete a virada. O resto cumpre."),
        point("Um exemplo concreto no quadro 4", "exemplo", "Abstrato convence pouco. Cena convence."),
      ],
      cta: point("Publica esta estrutura no próximo tema", "estrutura", "Capa, seis quadros, uma chamada. Salva e repete."),
    },
    {
      id: "tech",
      keys: ["ia", "inteligência", "inteligencia", "automação", "automacao", "prompt", "sistema", "tech", "negócio", "negocio", "api"],
      coverBody: "A máquina acelera. A tese continua sua.",
      hooks: [
        point("O sistema por trás do conteúdo", "sistema", "Ferramenta sem fluxo só produz rascunho."),
        point("IA não substitui o critério", "critério", "Ela multiplica o que você já sabe decidir."),
      ],
      passos: [
        point("Defina a tese em uma frase", "tese", "Sem isso, o modelo completa com o óbvio."),
        point("Separe fato, opinião e pedido", "fato", "Três blocos deixam o texto verificável."),
        point("Um exemplo do seu nicho no prompt", "exemplo", "Genérico devolve genérico."),
        point("Revise a promessa antes de publicar", "promessa", "Fluidez não é verdade."),
        point("Guarde o que funcionou", "Guarde", "Prompt bom vira peça do sistema, não chat perdido."),
        point("Meça o que a pessoa faz depois", "Meça", "Salvar, responder, comprar. Curtida é vaidade."),
      ],
      erros: [
        point("Pedir dez ideias e publicar a primeira", "primeira", "Volume não escolhe. Você escolhe."),
        point("Prompt enorme sem estrutura", "estrutura", "Contexto demais vira névoa."),
      ],
      cta: point("Fecha o fluxo e publica o próximo", "publica", "Salva o mapa. Roda em um tema real amanhã."),
    },
    {
      id: "nutri",
      keys: ["suplemento", "proteína", "proteina", "nutri", "dieta", "whey", "peptíd", "peptid", "alimentação", "alimentacao"],
      coverBody: "Molécula sem rotina é só rótulo.",
      hooks: [
        point("Mitos que travam o resultado", "travam", "O terceiro é o que faz a rotina parecer inútil."),
        point("Suplemento não cobre refeição faltando", "refeição", "A base continua sendo comida e sono."),
      ],
      mitos: [
        point("Mais cápsula é mais efeito", "cápsula", "Dose sem contexto vira gasto."),
        point("Jejum anula qualquer escolha ruim", "Jejum", "Janela curta não apaga o resto do dia."),
        point("Proteína em pó substitui o prato", "pó", "Ela completa. Não é o almoço."),
        point("Detox zera o fim de semana", "Detox", "O fígado não espera um suco para trabalhar."),
        point("Termogênico queima gordura sozinho", "sozinho", "Sem déficit e treino, o frasco é marketing."),
        point("O que funciona para o atleta serve para você", "atleta", "Meta, exame e rotina mudam a conta."),
      ],
      erros: [
        point("Começar pelo suplemento e não pelo prato", "prato", "A ordem invertida explica a maioria das estagnações."),
        point("Trocar a estratégia toda segunda", "segunda", "Quatro dias não são um teste."),
      ],
      cta: point("Leva o guia para a próxima orientação", "guia", "Salva e conversa com quem acompanha a sua dieta."),
    },
  ]

  const STRUCTURES = ["erros", "mitos", "sinais", "passos", "dicas", "habitos", "motivos"]

  function clean(text) {
    return String(text || "")
      .replace(/\s+/g, " ")
      .replace(/[—–]/g, "-")
      .trim()
  }

  function matchNiche(lower) {
    let best = null
    let score = 0
    NICHES.forEach((niche) => {
      const hits = niche.keys.filter((key) => lower.includes(key)).length
      if (hits > score) {
        score = hits
        best = niche
      }
    })
    return best
  }

  function structureOf(lower) {
    if (/erro/.test(lower)) return "erros"
    if (/mito/.test(lower)) return "mitos"
    if (/sinal/.test(lower)) return "sinais"
    if (/passo|etapa/.test(lower)) return "passos"
    if (/hábito|habito/.test(lower)) return "habitos"
    if (/motivo|razão|razao/.test(lower)) return "motivos"
    if (/dica|guia|como /.test(lower)) return "dicas"
    return "dicas"
  }

  function bank(niche, structure) {
    const direct = niche && niche[structure]
    if (direct && direct.length) return direct
    if (niche && niche.dicas && niche.dicas.length) return niche.dicas
    if (niche && niche.erros) return niche.erros
    if (niche && niche.passos) return niche.passos
    if (niche && niche.mitos) return niche.mitos
    if (niche && niche.sinais) return niche.sinais
    return null
  }

  function genericPoints(topic) {
    const tema = topic || "este assunto"
    return [
      point("O primeiro corte é o gancho", "gancho", `Quem lê sobre ${tema} decide nos dois primeiros segundos.`),
      point("Um exemplo vale mais que o conceito", "exemplo", `Mostre ${tema} acontecendo, não só o nome do tema.`),
      point("Tire o que não muda a decisão", "decisão", "Frase bonita sem consequência sai no quadro seguinte."),
      point("A prova fica no meio, não no fim", "prova", "Quem chegou ao quarto quadro precisa de um fato."),
      point("Fale como quem orienta, não como quem grita", "orienta", `O tom de ${tema} sustenta a confiança.`),
      point("Feche com uma ação de um verbo", "ação", "Salvar, enviar, agendar. Um só."),
    ]
  }

  function pickHighlight(headline) {
    const skip = new Set(["que", "para", "com", "uma", "seu", "sua", "dos", "das", "por", "não", "nao", "você", "voce"])
    const words = clean(headline).split(" ")
    const found = words.find((word) => word.length > 4 && !skip.has(word.toLowerCase()))
    return found || words[0] || ""
  }

  M.parsePrompt = function parsePrompt(raw) {
    const text = clean(raw)
    const lower = text.toLowerCase()
    const numMatch = lower.match(/\b(\d{1,2})\b/)
    return {
      text,
      lower,
      num: numMatch ? Number(numMatch[1]) : null,
      structure: structureOf(lower),
      niche: matchNiche(lower),
    }
  }

  function coverFrom(parsed, nonce) {
    if (parsed.niche && parsed.niche.hooks.length) {
      const hook = parsed.niche.hooks[(nonce || 0) % parsed.niche.hooks.length]
      if (!parsed.text || nonce) return hook
    }
    if (parsed.text) {
      const headline = parsed.text.charAt(0).toUpperCase() + parsed.text.slice(1)
      return point(headline, pickHighlight(headline), (parsed.niche && parsed.niche.coverBody) || "Abre com o gancho, desenvolve e fecha com uma chamada.")
    }
    return point("Uma ideia, oito quadros, uma chamada", "ideia", "Estrutura pronta para trocar o tema.")
  }

  function takePoints(parsed) {
    const source = bank(parsed.niche, parsed.structure) || genericPoints(parsed.text || "o tema")
    const list = source.slice()
    while (list.length < 6) list.push(source[list.length % source.length])
    return list.slice(0, 6)
  }

  function ctaFrom(parsed) {
    if (parsed.niche && parsed.niche.cta) return parsed.niche.cta
    return point("Salva e aplica no próximo post", "aplica", "A estrutura já está pronta. Falta o seu tema.")
  }

  M.suggestQuery = function suggestQuery(text) {
    const stop = new Set(["que", "para", "com", "uma", "seu", "sua", "dos", "das", "por", "não", "nao", "você", "voce", "este", "esta", "mais", "como"])
    return clean(text)
      .toLowerCase()
      .replace(/[^a-z0-9à-ú\s]/gi, "")
      .split(/\s+/)
      .filter((word) => word.length > 3 && !stop.has(word))
      .slice(0, 3)
      .join(" ")
  }

  function marksFrom(points, labels) {
    return labels.map((label, index) => {
      const pointItem = points[index % points.length] || {}
      return { label: label, text: clean(pointItem.body || pointItem.headline || "") }
    })
  }

  M.produceLocal = function produceLocal(prompt, nonce, templateId) {
    const template = M.templateById ? M.templateById(templateId) : null
    if (template && template.ownSequence && template.sample) {
      const parsedOwn = M.parsePrompt(prompt)
      const coverOwn = coverFrom(parsedOwn, nonce || 0)
      const pointsOwn = takePoints(parsedOwn)
      const ctaOwn = ctaFrom(parsedOwn)
      const slidesOwn = template.sample.map((sample, index) => {
        const last = template.sample.length - 1
        const generated = index === 0 ? coverOwn : index === last ? ctaOwn : pointsOwn[index - 1] || pointsOwn[0]
        const displayWord = template.coverWord
        const headline = index === 0 && displayWord
          ? clean((parsedOwn.text || displayWord).split(/\s+/).filter(function (word) { return word.length > 3 })[0] || displayWord).toUpperCase()
          : clean(generated.headline)
        return Object.assign({}, sample, {
          headline: headline,
          highlight: index === 0 && displayWord ? headline : clean(generated.highlight),
          body: clean(index === 0 ? sample.body || generated.body : generated.body || sample.body),
          layout: "",
          videoQuery: M.suggestQuery(generated.headline),
          animationStyle: sample.animationStyle || "",
          items: (sample.items || []).map(function (entry, itemIndex) {
            const pointItem = pointsOwn[itemIndex] || {}
            return { label: entry.label, text: clean(pointItem.headline || entry.text) }
          }),
          metric: sample.metric || "",
          source: sample.source || "",
        })
      })
      return { slides: slidesOwn, parsed: parsedOwn, source: "local" }
    }
    const parsed = M.parsePrompt(prompt)
    const cover = coverFrom(parsed, nonce || 0)
    const points = takePoints(parsed)
    const cta = ctaFrom(parsed)
    const topic = clean(parsed.text || "o tema")
    const sequence = M.EDITORIAL_SEQUENCE || []
    const raw = [
      cover,
      points[0],
      { headline: "A virada de " + topic + " cabe em *três marcos*", highlight: "três", body: "" },
      { headline: "A ordem dos fatos muda a *leitura*", highlight: "leitura", body: "" },
      { headline: "Quatro passos para *aplicar* " + topic, highlight: "aplicar", body: "" },
      points[3] || points[1],
      points[4] || points[2],
      cta,
    ]
    const slides = raw.map((item, index) => {
      const layout = sequence[index] || (index === 0 ? "cover" : "contexto-escuro")
      const slide = {
        role: index === 0 ? "cover" : index === 7 ? "cta" : "point",
        layout: layout,
        kicker: String(index + 1).padStart(2, "0"),
        headline: clean(item.headline),
        highlight: clean(item.highlight),
        body: clean(item.body),
        videoQuery: M.suggestQuery(item.headline),
        source: index === 1 || index === 5 ? "Fontes: leitura editorial do tema" : "",
        metric: index === 1 ? "O dado que segura a atenção" : index === 6 ? "1 tese. 1 prova. 1 chamada." : "",
        items: [],
        ctaTone: "dark",
      }
      if (layout === "timeline-laranja") slide.items = marksFrom(points, ["2018", "2021", "2024"])
      if (layout === "timeline-clara") slide.items = marksFrom(points.slice(1), ["Começo", "Virada", "Agora"])
      if (layout === "infografico-passos") {
        slide.items = points.slice(0, 4).map((pointItem, step) => ({
          label: String(step + 1).padStart(2, "0"),
          text: clean(pointItem.headline),
        }))
      }
      return slide
    })
    return { slides, parsed, source: "local" }
  }

  M.reheadline = function reheadline(prompt, nonce) {
    const parsed = M.parsePrompt(prompt)
    const next = (nonce || 0) + 1
    if (parsed.niche && parsed.niche.hooks.length) {
      return parsed.niche.hooks[next % parsed.niche.hooks.length]
    }
    const base = parsed.text || "o seu próximo carrossel"
    const alts = [
      point(base.charAt(0).toUpperCase() + base.slice(1), pickHighlight(base), "Versão direta do mesmo tema."),
      point(`Pare de adiar: ${base}`, "adiar", "O gancho cobra uma decisão."),
      point(`O ponto que organiza ${base}`, "organiza", "Menos ruído, uma tese."),
      point(`Leitura curta sobre ${base}`, "curta", "Cabe no polegar e ainda diz algo."),
    ]
    return alts[next % alts.length]
  }

  function extractJson(text) {
    const fenced = String(text || "").match(/```(?:json)?\s*([\s\S]*?)```/)
    const raw = fenced ? fenced[1] : String(text || "")
    const start = raw.indexOf("{")
    const end = raw.lastIndexOf("}")
    if (start < 0 || end < start) throw new Error("Não achei um JSON na resposta. Cole o bloco que o Claude devolveu.")
    try {
      return JSON.parse(raw.slice(start, end + 1))
    } catch (error) {
      throw new Error("O JSON está incompleto. Peça ao Claude para responder de novo.")
    }
  }

  function withStar(headline, highlight) {
    const text = clean(headline) || "Quadro sem título"
    const word = clean(highlight).replace(/\*/g, "")
    if (text.indexOf("*") >= 0 || !word) return text
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    if (!new RegExp(escaped, "i").test(text)) return text
    return text.replace(new RegExp(escaped, "i"), function (match) { return "*" + match + "*" })
  }

  function normalizeLlm(data) {
    const slides = ((data && data.slides) || []).slice(0, 8)
    if (!Array.isArray(slides) || slides.length < 7) {
      throw new Error("Preciso de 7 ou 8 slides. Recebi " + (Array.isArray((data && data.slides) || []) ? ((data && data.slides) || []).length : 0) + ".")
    }
    return {
      eyebrow: clean(data.eyebrow),
      pill: clean(data.pill),
      slides: slides.map((slide, index) => {
        const highlight = clean(slide.highlight).replace(/\*/g, "")
        const layout = clean(slide.layout) || (M.EDITORIAL_SEQUENCE && M.EDITORIAL_SEQUENCE[index]) || ""
        const items = Array.isArray(slide.items)
          ? slide.items.slice(0, 6).map((entry) => ({
              label: clean(entry && (entry.label || entry.year || entry.title)),
              text: clean(entry && (entry.text || entry.body || entry.desc)),
            }))
          : []
        return {
          role: index === 0 ? "cover" : index === slides.length - 1 ? "cta" : "point",
          layout: layout,
          animationStyle: clean(slide.animationStyle),
          kicker: clean(slide.kicker) || String(index + 1).padStart(2, "0"),
          headline: withStar(slide.headline, highlight),
          highlight: highlight,
          body: clean(slide.body),
          videoQuery: clean(slide.videoQuery),
          source: clean(slide.source),
          metric: clean(slide.metric),
          items: items.length ? items : M.defaultItems ? M.defaultItems(layout) : [],
          ctaTone: clean(slide.ctaTone) === "orange" ? "orange" : "dark",
        }
      }),
    }
  }

  const LLM_SYSTEM = [
    "Você é o roteirista da Máquina de Carrosséis do Ultra Studio.",
    "Responda APENAS com JSON válido, sem texto antes ou depois.",
    "Formato: {\"eyebrow\":\"linha curta\",\"pill\":\"rótulo curto\",\"slides\":[{\"role\":\"cover\",\"layout\":\"cover\",\"kicker\":\"01\",\"headline\":\"Frase com *palavra* em destaque\",\"highlight\":\"palavra\",\"body\":\"\",\"metric\":\"\",\"source\":\"\",\"videoQuery\":\"news desk\",\"items\":[{\"label\":\"2018\",\"text\":\"marco curto\"}]}]}",
    "Exatamente 8 slides, nesta ordem de layout: cover, contexto-escuro, timeline-laranja, timeline-clara, infografico-passos, claro-midia, contexto-escuro, cta-editorial.",
    "A headline da capa marca o trecho de destaque com asteriscos, assim: *palavra*.",
    "Títulos fortes. Corpo enxuto, no máximo 18 palavras.",
    "Slides timeline-laranja e timeline-clara trazem items com 3 ou 4 marcos {label, text}.",
    "O slide infografico-passos traz exatamente 4 items com label 01, 02, 03, 04 e text curto.",
    "source é o rodapé opcional, no formato Fontes: ...",
    "metric é a linha de dado laranja dos slides contexto-escuro.",
    "Cada slide inclui videoQuery: um termo curto de 2 a 4 palavras, em inglês, para buscar um vídeo de apoio daquela cena.",
    "Cada slide inclui animationStyle, um destes valores: kinetic-text, living-gradient, mask-reveal, number-counter, light-sweep, parallax-depth, logo-timeline, ou vazio.",
    "A Máquina tem 19 templates. Siga o template citado no pedido.",
    "Português do Brasil. Sem emoji. Sem travessão. Sem nome de pessoa real. Sem marca de terceiro.",
  ].join(" ")

  M.buildClaudePrompt = function buildClaudePrompt(project) {
    const template = M.templateById(project && project.templateId)
    const brand = (project && project.brand) || {}
    return [
      "Crie um carrossel de " + ((template.sample && template.sample.length) || 8) + " slides.",
      "Tema: " + ((project && project.prompt) || "um tema educativo para redes sociais"),
      "Template: " + template.name + " (" + template.category + ").",
      "Marca: " + (brand.name || "a marca") + " " + (brand.handle || "@seuhandle") + ".",
      "Tom: direto, profissional, em português do Brasil.",
      project && project.news && project.news.enabled
        ? "Baseie o roteiro nesta notícia:\n" + (project.news.text || project.prompt || "")
        : "",
      "Inclua em cada slide o campo videoQuery com 2 a 4 palavras em inglês para achar um vídeo da cena.",
      template && template.ownSequence
        ? "Este template tem sequência própria. Não use os layouts editoriais internos. Preencha headline, body, metric, source, items e animationStyle. " + (template.brief || "")
        : "Use esta sequência de layout: cover, contexto-escuro, timeline-laranja, timeline-clara, infografico-passos, claro-midia, contexto-escuro, cta-editorial.",
      "Inclua animationStyle em cada slide: kinetic-text, living-gradient, mask-reveal, number-counter, light-sweep, parallax-depth, logo-timeline, ou vazio.",
      "Nos slides de timeline e no infográfico, preencha items com label e text.",
      "Quando houver fonte, preencha source como Fontes: ...",
      "Responda apenas com JSON. A capa precisa ter uma *palavra* entre asteriscos para o destaque laranja.",
      "O último slide é a chamada para ação em primeira pessoa, pedindo para salvar ou comentar uma palavra-chave.",
    ].join("\n")
  }

  M.parseClaudeResponse = function parseClaudeResponse(raw) {
    const data = extractJson(raw)
    return normalizeLlm(data)
  }

  function claudeError(response, payload) {
    const message = (payload && payload.error && payload.error.message) || ""
    if (response.status === 401 || /invalid x-api-key|authentication/i.test(message)) {
      return "A chave não foi aceita. Confira se ela começa com sk-ant-."
    }
    if (response.status === 404) return "Esse modelo não foi encontrado. Escolha outro na lista."
    return message || "O Claude recusou o pedido (" + response.status + ")."
  }

  M.testClaude = async function testClaude(settings) {
    const key = settings && settings.key
    if (!key) throw new Error("Cole a chave da API antes de testar.")
    let response
    try {
      response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": key,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model: settings.model || "claude-sonnet-4-20250514",
          max_tokens: 16,
          messages: [{ role: "user", content: "Responda apenas: ok" }],
        }),
      })
    } catch (error) {
      throw new Error("Não consegui alcançar o Claude. Confira a internet. Se o navegador bloquear, use a aba Chat / Code.")
    }
    const payload = await response.json().catch(function () { return {} })
    if (!response.ok) throw new Error(claudeError(response, payload))
    return true
  }

  M.produceLLM = async function produceLLM(prompt, settings) {
    const key = settings && settings.key
    if (!key) throw new Error("Sem chave de API neste navegador.")
    const provider = settings.provider === "openai" ? "openai" : "anthropic"
    let content = ""
    if (provider === "openai") {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + key,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: settings.model || "gpt-4o-mini",
          temperature: 0.7,
          messages: [
            { role: "system", content: LLM_SYSTEM },
            { role: "user", content: prompt || "Um carrossel educativo de 8 slides." },
          ],
        }),
      })
      const payload = await response.json()
      if (!response.ok) throw new Error((payload.error && payload.error.message) || "OpenAI recusou o pedido.")
      content = payload.choices && payload.choices[0] && payload.choices[0].message && payload.choices[0].message.content
    } else {
      let response
      try {
        response = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: {
            "x-api-key": key,
            "anthropic-version": "2023-06-01",
            "anthropic-dangerous-direct-browser-access": "true",
            "content-type": "application/json",
          },
          body: JSON.stringify({
            model: settings.model || "claude-sonnet-4-20250514",
            max_tokens: 8000,
            system: LLM_SYSTEM,
            messages: [{ role: "user", content: prompt || "Um carrossel educativo de 8 slides." }],
          }),
        })
      } catch (error) {
        throw new Error("Não consegui alcançar o Claude. Confira a internet ou use a aba Chat / Code.")
      }
      const payload = await response.json().catch(function () { return {} })
      if (!response.ok) throw new Error(claudeError(response, payload))
      content = (payload.content || []).map((block) => block.text || "").join("\n")
    }
    const parsed = normalizeLlm(extractJson(content))
    parsed.source = provider
    return parsed
  }

  M.STRUCTURES = STRUCTURES
})(window)
