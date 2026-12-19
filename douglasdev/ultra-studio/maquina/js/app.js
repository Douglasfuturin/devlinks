/* Interface da Máquina: projetos locais, editor e exportação. */
;(function (root) {
  const M = root.Maquina
  const KEY = "ultra.maquina.v1"
  const KEYS = "ultra.maquina.keys"
  const LIGHT = new Set(["editorial-card-claro", "editorial-claro", "colagem-pop", "chapado", "clinico", "clean-luxury", "botanico", "threads", "creme-azul", "prompt-lab", "motion-lab", "creator-rosa", "bordo-creme"])

  const state = {
    route: "home",
    data: { seeded: false, projects: [] },
    projectId: null,
    slideIndex: 0,
    sort: "recent",
    query: "",
    modalCat: "TODOS OS TEMAS",
    modalQuery: "",
    modalTemplate: null,
    modalFormat: "static",
    mediaSide: "a",
    playing: false,
    raf: 0,
    textTarget: "headline",
    selection: null,
    zoom: "fit",
    regions: [],
    paintToken: 0,
    keys: { provider: "openai", key: "", model: "", useLLM: false },
    previewProject: null,
    previewIndex: 0,
    previewPlaying: false,
    previewStop: true,
  }

  function uid() {
    return "p" + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4)
  }

  function toast(message) {
    const el = document.getElementById("toast")
    el.textContent = message
    el.hidden = false
    clearTimeout(toast.timer)
    toast.timer = setTimeout(() => { el.hidden = true }, 2800)
  }

  function showJob(label) {
    document.getElementById("job").hidden = false
    document.getElementById("job-label").textContent = label
    setJob(0.04)
  }

  function setJob(ratio, label) {
    document.getElementById("job-bar").style.width = Math.round(Math.max(0, Math.min(1, ratio)) * 100) + "%"
    if (label) document.getElementById("job-label").textContent = label
  }

  function hideJob() {
    document.getElementById("job").hidden = true
  }

  function download(blob, name) {
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = name
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 8000)
  }

  function slug(name) {
    return String(name || "carrossel")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "carrossel"
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }

  function project() {
    return state.data.projects.find((item) => item.id === state.projectId) || null
  }

  function currentSlide() {
    const item = project()
    if (!item || !item.slides.length) return null
    if (state.slideIndex >= item.slides.length) state.slideIndex = item.slides.length - 1
    return item.slides[state.slideIndex]
  }

  function activeStyle() {
    const slide = currentSlide()
    if (!slide) return null
    return state.textTarget === "body" ? slide.bodyStyle : slide.headlineStyle
  }

  function themeFor(template) {
    return LIGHT.has(template.id) ? "light" : "dark"
  }

  function makeSlide(template, copy, index) {
    const pack = template.styles[copy.role] || template.styles.cover
    return {
      id: uid(),
      role: copy.role || "point",
      layoutId: copy.layout || copy.layoutId || "",
      kicker: copy.kicker || String(index + 1).padStart(2, "0"),
      headline: copy.headline || "",
      highlight: copy.highlight || "",
      body: copy.body || "",
      metric: copy.metric || "",
      source: copy.source || "",
      ctaTone: copy.ctaTone === "orange" ? "orange" : "dark",
      animationStyle: copy.animationStyle || "",
      items: Array.isArray(copy.items) ? JSON.parse(JSON.stringify(copy.items)) : [],
      headlineStyle: M.textStyle(copy.layout && copy.layout !== "cover" ? { font: "Inter", size: 48, weight: 800, tracking: -1.2, lineHeight: 1.06 } : pack.headline),
      bodyStyle: M.textStyle(copy.layout && copy.layout !== "cover" ? { font: "Inter", size: 24, bold: false, weight: 500, tracking: 0, lineHeight: 1.35 } : pack.body),
      media: Object.assign(M.defaultMedia(), { videoQuery: copy.videoQuery || (M.suggestQuery ? M.suggestQuery(copy.headline || "") : "") }),
      mediaB: M.defaultMedia(),
      colors: { bg: "", overlay: "", overlayOpacity: null, texture: "", touched: false },
      chrome: Object.assign({
        topLeft: "Powered by Ultra Studio",
        topCenter: (template.sampleBrand && template.sampleBrand.handle) || "@seuhandle",
        topRight: String(index + 1).padStart(2, "0") + " //",
        eyebrow: "Por dentro dos bastidores",
        pill: "IA e ferramentas",
        category: "ESTUDO DE CASO",
        verified: true,
        divider: true,
        pillVisible: true,
        cardColor: "#F5F3EE",
        baseColor: "#000000",
      }, template.chrome || {}),
      layout: JSON.parse(JSON.stringify(template.layout || { gradient: 1 })),
    }
  }

  function makeProject(template, name) {
    const now = Date.now()
    return {
      id: uid(),
      name: name || template.name,
      createdAt: now,
      updatedAt: now,
      templateId: template.id,
      ratio: "4:5",
      format: "static",
      theme: themeFor(template),
      brand: {
        handle: template.sampleBrand.handle,
        name: template.sampleBrand.name,
        tag: template.sampleBrand.tag,
        showSwipe: !template.noSwipe,
        bg: "",
        text: "",
        accent: "",
        lock: false,
      },
      prompt: template.prompt,
      nonce: 0,
      video: { duration: 4, transition: "fade", fps: 30, audio: "", audioName: "", textAnim: "rise", newsBar: false, newsBadge: false, badgeText: "AGORA" },
      news: { enabled: false, text: "" },
      slides: template.sample.map((copy, index) => makeSlide(template, copy, index)),
    }
  }

  function demoProject(template) {
    const item = makeProject(template, template.name)
    item.id = "demo"
    return item
  }

  function applyGenerated(item, result) {
    const template = M.templateById(item.templateId)
    item.slides = result.slides.map((copy, index) => makeSlide(template, copy, index))
    item.slides.forEach((slide) => {
      if (!slide.chrome) return
      if (result.eyebrow) slide.chrome.eyebrow = result.eyebrow
      if (result.pill) {
        slide.chrome.pill = result.pill
        slide.chrome.category = result.pill
      }
      const copy = result.slides[item.slides.indexOf(slide)]
      if (!copy) return
      if (copy.layout) slide.layoutId = copy.layout
      if (copy.metric) slide.metric = copy.metric
      if (copy.source) slide.source = copy.source
      if (copy.ctaTone) slide.ctaTone = copy.ctaTone
      if (Array.isArray(copy.items) && copy.items.length) slide.items = JSON.parse(JSON.stringify(copy.items))
      if (copy.videoQuery && slide.media) slide.media.videoQuery = copy.videoQuery
      if (copy.animationStyle) slide.animationStyle = copy.animationStyle
      if (template.ownSequence) slide.layoutId = ""
    })
    item.updatedAt = Date.now()
    state.slideIndex = 0
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) state.data = JSON.parse(raw)
    } catch (error) {
      state.data = { seeded: false, projects: [] }
    }
    if (!state.data || !Array.isArray(state.data.projects)) state.data = { seeded: false, projects: [] }
    if (!state.data.seeded && state.data.projects.length === 0) {
      const luz = makeProject(M.templateById("editorial-claro"), "Luz que vende o espaço")
      applyGenerated(luz, M.produceLocal(luz.prompt, 0, luz.templateId))
      const pele = makeProject(M.templateById("botanico"), "Ordem da rotina")
      applyGenerated(pele, M.produceLocal(pele.prompt, 0, pele.templateId))
      luz.updatedAt = Date.now() - 86400000
      pele.updatedAt = Date.now() - 3600000
      state.data = { seeded: true, projects: [pele, luz] }
      save()
    }
    try {
      const keys = JSON.parse(localStorage.getItem(KEYS) || "null")
      if (keys && typeof keys === "object") state.keys = Object.assign(state.keys, keys)
    } catch (error) {}
  }

  function save() {
    const payload = JSON.parse(JSON.stringify(state.data))
    try {
      localStorage.setItem(KEY, JSON.stringify(payload))
      return true
    } catch (error) {
      payload.projects.forEach((item) => {
        if (item.video) {
          item.video.audio = ""
          item.video.audioName = ""
        }
        item.slides.forEach((slide) => {
          if (slide.media && String(slide.media.src).startsWith("data:") && slide.media.src.length > 250000) {
            slide.media.src = ""
          }
        })
      })
      try {
        localStorage.setItem(KEY, JSON.stringify(payload))
        state.data = payload
        toast("Salvo sem arquivos pesados. O navegador ficou sem espaço.")
        return true
      } catch (again) {
        toast("Não coube no navegador. Exporte o JSON.")
        return false
      }
    }
  }

  let saveTimer = 0
  function scheduleSave() {
    clearTimeout(saveTimer)
    saveTimer = setTimeout(save, 350)
  }

  function visibleProjects() {
    const q = state.query.trim().toLowerCase()
    const list = state.data.projects.filter((item) => !q || item.name.toLowerCase().includes(q))
    if (state.sort === "az") list.sort((a, b) => a.name.localeCompare(b.name, "pt"))
    else list.sort((a, b) => b.updatedAt - a.updatedAt)
    return list
  }

  function visibleTemplates() {
    const q = state.modalQuery.trim().toLowerCase()
    return M.TEMPLATES.filter((template) => {
      const catOk = state.modalCat === "TODOS OS TEMAS" || template.category === state.modalCat
      const blob = (template.name + " " + template.category + " " + template.keywords + " " + template.code).toLowerCase()
      return catOk && (!q || blob.includes(q))
    })
  }

  function setNav() {
    document.querySelectorAll("[data-nav]").forEach((link) => {
      link.classList.toggle("on", link.dataset.nav === state.route)
    })
    document.getElementById("view-home").hidden = state.route !== "home"
    document.getElementById("view-templates").hidden = state.route !== "templates"
    document.getElementById("view-projetos").hidden = state.route !== "projetos"
    document.getElementById("view-editor").hidden = state.route !== "editor"
  }

  function projectCard(item, index) {
    const tones = ["cream", "dark", "orange"]
    const card = document.createElement("article")
    card.className = "pcard tone-" + tones[(index || 0) % tones.length]
    card.innerHTML =
      '<button type="button" class="card-go" data-action="open-project" data-id="' + item.id + '" aria-label="Abrir">↗</button>' +
      '<div class="mosaic">' +
      [0, 1, 2, 3].map((slot) => '<canvas data-slide="' + slot + '"></canvas>').join("") +
      "</div>" +
      '<button type="button" class="pcard-open" data-action="open-project" data-id="' + item.id + '">' + escapeHtml(item.name) + "</button>" +
      '<div class="pcard-meta"><span>' + item.slides.length + ' slides</span><span class="spacer"></span>' +
      '<button type="button" class="icon-btn" data-action="dup-project" data-id="' + item.id + '" aria-label="Duplicar">⧉</button>' +
      '<button type="button" class="icon-btn" data-action="del-project" data-id="' + item.id + '" aria-label="Excluir">×</button></div>'
    return card
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]))
  }

  function templateCard(template, selectable, index) {
    const tones = ["cream", "orange", "dark"]
    const card = document.createElement("article")
    const feature = !selectable && index === 0 ? " feature" : ""
    card.className = "tcard tone-" + tones[(index || 0) % tones.length] + feature + (selectable && state.modalTemplate === template.id ? " is-selected" : "")
    card.innerHTML =
      '<button type="button" class="card-go" data-action="use-template" data-id="' + template.id + '" aria-label="Usar">↗</button>' +
      '<button type="button" class="tcard-hit" data-action="pick-template" data-id="' + template.id + '">' +
      '<canvas data-template="' + template.id + '"></canvas><span class="tcheck" aria-hidden="true">✓</span></button>' +
      '<div class="tcard-hover">' +
      '<button type="button" data-action="use-template" data-id="' + template.id + '">Usar</button>' +
      '<button type="button" data-action="preview-template" data-id="' + template.id + '">Pré-visualizar</button></div>' +
      '<div class="tcard-meta"><strong>#' + template.code + " " + escapeHtml(template.name) + "</strong>" +
      "<span>" + escapeHtml(template.category) + "</span>" +
      '<span class="badge">ESTÁTICO + VÍDEO</span></div>'
    return card
  }

  async function paintTemplateCanvases(root) {
    const nodes = [...root.querySelectorAll("canvas[data-template]")]
    for (const canvas of nodes) {
      const template = M.templateById(canvas.dataset.template)
      const demo = demoProject(template)
      await M.paintCanvas(canvas, demo, demo.slides[0], { scale: 0.3, isLast: false })
    }
  }

  async function paintProjectCanvases(root) {
    const cards = [...root.querySelectorAll(".pcard")]
    const list = visibleProjects()
    for (let i = 0; i < cards.length; i++) {
      const item = list[i]
      const canvases = [...cards[i].querySelectorAll("canvas")]
      for (let s = 0; s < canvases.length; s++) {
        const slide = item.slides[s] || item.slides[item.slides.length - 1]
        await M.paintCanvas(canvases[s], item, slide, { scale: 0.16, isLast: s === item.slides.length - 1 })
      }
    }
  }

  function renderLists() {
    const homes = document.getElementById("home-projects")
    const pages = document.getElementById("page-projects")
    homes.innerHTML = ""
    pages.innerHTML = ""
    const list = visibleProjects()
    if (!list.length) {
      homes.innerHTML = '<p class="help">Nenhum projeto ainda.</p>'
      pages.innerHTML = homes.innerHTML
    } else {
      list.forEach((item, index) => {
        homes.appendChild(projectCard(item, index))
        pages.appendChild(projectCard(item, index))
      })
    }
    const mount = (id) => {
      const host = document.getElementById(id)
      host.innerHTML = ""
      M.TEMPLATES.forEach((template, index) => host.appendChild(templateCard(template, false, index)))
      return host
    }
    const homeTemplates = mount("home-templates")
    const pageTemplates = mount("page-templates")
    paintProjectCanvases(homes)
    paintProjectCanvases(pages)
    paintTemplateCanvases(homeTemplates)
    paintTemplateCanvases(pageTemplates)
    document.querySelectorAll('[data-action="sort"]').forEach((button) => {
      button.classList.toggle("on", button.dataset.sort === state.sort)
    })
  }

  function renderModalGrid() {
    const host = document.getElementById("modal-grid")
    host.innerHTML = ""
    visibleTemplates().forEach((template, index) => host.appendChild(templateCard(template, true, index)))
    paintTemplateCanvases(host)
    document.getElementById("create-btn").disabled = !state.modalTemplate
  }

  function renderCats() {
    const host = document.getElementById("cats")
    host.innerHTML = ""
    M.CATEGORIES.forEach((cat) => {
      const button = document.createElement("button")
      button.type = "button"
      button.className = "cat" + (cat === state.modalCat ? " on" : "")
      button.dataset.action = "cat"
      button.dataset.cat = cat
      button.textContent = cat
      host.appendChild(button)
    })
  }

  function openModal() {
    state.modalTemplate = null
    document.getElementById("modal").hidden = false
    document.getElementById("create-btn").disabled = true
    renderCats()
    renderModalGrid()
  }

  function closeModal() {
    document.getElementById("modal").hidden = true
  }

  function createFrom(templateId, name) {
    const template = M.templateById(templateId)
    const item = makeProject(template, (name || "").trim() || template.name)
    state.data.projects.unshift(item)
    state.data.seeded = true
    if (state.newsStart) {
      state.newsStart = false
      armNews(item)
    } else if (state.modalFormat === "video") {
      item.format = "video"
      const motions = ["pulso", "grade", "particulas"]
      item.slides.forEach((slide, index) => {
        slide.media.kind = "motion"
        slide.media.motion = motions[index % motions.length]
        slide.media.videoQuery = M.suggestQuery(slide.headline)
      })
    }
    save()
    closeModal()
    openEditor(item.id)
  }

  function openEditor(id) {
    state.projectId = id
    state.slideIndex = 0
    state.selection = null
    state.textTarget = "headline"
    const next = "#editor/" + id
    if (location.hash === next) enterEditor()
    else location.hash = next
  }

  function fillSelects() {
    if (fillSelects.ready) return
    const font = document.getElementById("text-font")
    M.FONTS.forEach((item) => {
      const option = document.createElement("option")
      option.value = item.id
      option.textContent = item.label
      font.appendChild(option)
    })
    const animSelect = document.getElementById("anim-style")
    if (animSelect && M.ANIMATION_STYLES) {
      M.ANIMATION_STYLES.forEach((item) => {
        const option = document.createElement("option")
        option.value = item.id
        option.textContent = item.label
        animSelect.appendChild(option)
      })
    }
    const layoutSelect = document.getElementById("slide-layout")
    if (layoutSelect && M.SLIDE_LAYOUTS) {
      M.SLIDE_LAYOUTS.forEach((item) => {
        const option = document.createElement("option")
        option.value = item.id
        option.textContent = item.label
        layoutSelect.appendChild(option)
      })
    }
    const select = document.getElementById("editor-template")
    M.TEMPLATES.forEach((item) => {
      const option = document.createElement("option")
      option.value = item.id
      option.textContent = "#" + item.code + "  " + item.name
      select.appendChild(option)
    })
    const gallery = document.getElementById("gallery")
    M.GALLERY.forEach((item) => {
      const button = document.createElement("button")
      button.type = "button"
      button.className = "gallery-item"
      button.dataset.action = "pick-photo"
      button.dataset.src = item.src
      button.innerHTML = '<img src="' + item.src + '" alt="' + escapeHtml(item.alt) + '">'
      gallery.appendChild(button)
    })
    fillSelects.ready = true
  }

  function setControl(id, value) {
    const el = document.getElementById(id)
    if (!el || document.activeElement === el) return
    if (el.type === "checkbox") el.checked = Boolean(value)
    else el.value = value == null ? "" : value
  }

  function setBind(path, value) {
    document.querySelectorAll('[data-bind="' + path + '"]').forEach((el) => {
      if (document.activeElement === el) return
      if (el.type === "checkbox") el.checked = Boolean(value)
      else if (value != null && value !== "") el.value = value
    })
  }

  function syncForm() {
    const item = project()
    const slide = currentSlide()
    if (!item || !slide) return
    const template = M.templateById(item.templateId)
    const pal = M.resolvePalette(item, slide, template)
    const style = activeStyle()
    setControl("ratio", item.ratio)
    setControl("format", item.format)
    setControl("editor-template", item.templateId)
    setControl("prompt", item.prompt)
    setControl("brand-handle", item.brand.handle)
    setControl("brand-name", item.brand.name)
    setControl("brand-tag", item.brand.tag)
    setControl("brand-swipe", item.brand.showSwipe)
    setControl("brand-bg", item.brand.bg || pal.bg)
    setControl("brand-text", item.brand.text || pal.text)
    setControl("brand-accent", item.brand.accent || pal.accent)
    setControl("text-headline", slide.headline)
    setControl("text-body", slide.body)
    setControl("text-font", style.font)
    setControl("text-size", style.size)
    setControl("text-lh", style.lineHeight)
    setControl("text-track", style.tracking)
    setControl("text-color", (style.customColor && style.color) || pal.text)
    setBind("media.blur", slide.media.blur)
    setBind("media.saturation", slide.media.saturation)
    setBind("media.brightness", slide.media.brightness)
    setBind("media.contrast", slide.media.contrast)
    setBind("media.scale", slide.media.scale)
    setBind("media.x", slide.media.x)
    setBind("media.y", slide.media.y)
    setBind("media.opacity", slide.media.opacity)
    setBind("media.padTop", slide.media.padTop)
    setBind("media.padBottom", slide.media.padBottom)
    setBind("media.radius", slide.media.radius)
    const media = Object.assign(M.defaultMedia(), state.mediaSide === "b" ? slide.mediaB || {} : slide.media || {})
    setControl("video-query", media.videoQuery || "")
    setControl("video-url", String(media.videoUrl || "").indexOf("http") === 0 ? media.videoUrl : "")
    setControl("clip-trim", media.trimStart || 0)
    setControl("clip-duration", media.clipDuration || 4)
    setControl("clip-speed", String(media.speed || 1))
    setControl("clip-loop", media.loop !== false)
    setControl("clip-muted", media.muted !== false)
    setControl("anim-style", slide.animationStyle || "")
    setControl("text-anim", item.video.textAnim || "rise")
    setControl("news-bar", Boolean(item.video.newsBar))
    setControl("news-badge", Boolean(item.video.newsBadge))
    setControl("badge-text", item.video.badgeText || "AGORA")
    setControl("news-enabled", Boolean(item.news && item.news.enabled))
    setControl("news-text", (item.news && item.news.text) || "")
    document.querySelectorAll("#media-kind button").forEach((button) => {
      const kind = media.kind === "motion" ? "video" : media.kind || "photo"
      button.classList.toggle("on", button.dataset.kind === kind)
    })
    document.querySelectorAll("#media-side button").forEach((button) => {
      button.classList.toggle("on", button.dataset.side === (state.mediaSide === "b" ? "b" : "a"))
    })
    const trimOut = document.getElementById("out-trim")
    const clipOut = document.getElementById("out-clip")
    if (trimOut) trimOut.textContent = Number(media.trimStart || 0).toFixed(1)
    if (clipOut) clipOut.textContent = Number(media.clipDuration || 4).toFixed(1)
    setControl("color-bg", slide.colors.bg || pal.bg)
    setControl("color-overlay", slide.colors.overlay || "")
    setControl("color-op", slide.colors.overlayOpacity == null ? template.overlayOpacity || 0 : slide.colors.overlayOpacity)
    setControl("color-texture", slide.colors.texture || "")
    setControl("video-duration", item.video.duration)
    setControl("video-transition", item.video.transition)
    document.getElementById("out-size").textContent = Math.round(style.size)
    document.getElementById("out-lh").textContent = Number(style.lineHeight).toFixed(2)
    document.getElementById("out-track").textContent = Number(style.tracking).toFixed(1)
    document.getElementById("out-blur").textContent = Number(slide.media.blur).toFixed(1)
    document.getElementById("out-dur").textContent = Number(item.video.duration).toFixed(1) + "s"
    document.getElementById("audio-name").textContent = item.video.audioName || "Sem trilha"
    document.getElementById("style-bold").classList.toggle("on", style.bold)
    document.getElementById("style-italic").classList.toggle("on", style.italic)
    document.getElementById("style-upper").classList.toggle("on", style.upper)
    document.querySelectorAll("[data-action='align']").forEach((button) => {
      button.classList.toggle("on", button.dataset.align === style.align)
    })
    document.querySelectorAll("#text-target button").forEach((button) => {
      button.classList.toggle("on", button.dataset.target === state.textTarget)
    })
    document.querySelectorAll("[data-action='theme']").forEach((button) => {
      button.classList.toggle("on", button.dataset.theme === item.theme)
    })
    const ratio = M.RATIOS[item.ratio]
    document.getElementById("dims").textContent = ratio.w + "×" + ratio.h
    renderChips()
    syncSlideLayout()
    syncPosition()
    const mediaOn = state.selection === "media"
    document.getElementById("media-float").hidden = !mediaOn
  }

  function renderChips() {
    const slide = currentSlide()
    const host = document.getElementById("chips")
    if (!slide) return
    host.innerHTML = ""
    slide.headline.replace(/\*/g, "").split(/\s+/).filter(Boolean).forEach((word) => {
      const button = document.createElement("button")
      button.type = "button"
      button.className = "chip" + (slide.highlight && word.toLowerCase() === slide.highlight.toLowerCase() ? " on" : "")
      button.dataset.action = "pick-chip"
      button.dataset.word = word
      button.textContent = word
      host.appendChild(button)
    })
  }

  function ensureThumbs(force) {
    const host = document.getElementById("thumbs")
    const item = project()
    if (!item) return
    if (force || host.children.length !== item.slides.length) {
      host.innerHTML = ""
      item.slides.forEach((slide, index) => {
        const node = document.createElement("div")
        node.className = "thumb"
        node.innerHTML =
          '<button type="button" class="thumb-open" data-action="select-slide" data-index="' + index + '">' +
          '<canvas></canvas><span>' + String(index + 1).padStart(2, "0") + "</span></button>" +
          '<div class="thumb-ops">' +
          '<button type="button" data-action="slide-up" data-index="' + index + '" aria-label="Mover para cima">↑</button>' +
          '<button type="button" data-action="slide-down" data-index="' + index + '" aria-label="Mover para baixo">↓</button>' +
          '<button type="button" data-action="slide-dup" data-index="' + index + '" aria-label="Duplicar">⧉</button>' +
          '<button type="button" data-action="slide-del" data-index="' + index + '" aria-label="Excluir">×</button></div>'
        host.appendChild(node)
      })
    }
    ;[...host.children].forEach((node, index) => node.classList.toggle("on", index === state.slideIndex))
  }

  function applyZoom() {
    const item = project()
    if (!item) return
    const ratio = M.RATIOS[item.ratio]
    const stage = document.getElementById("stage")
    const frame = document.getElementById("stage-frame")
    const canvas = document.getElementById("stage-canvas")
    const pad = 28
    const fit = Math.max(0.08, Math.min((stage.clientWidth - pad) / ratio.w, (stage.clientHeight - pad) / ratio.h))
    const scale = state.zoom === "fit" ? fit : state.zoom
    canvas.style.width = Math.round(ratio.w * scale) + "px"
    canvas.style.height = Math.round(ratio.h * scale) + "px"
    frame.style.width = canvas.style.width
    frame.style.height = canvas.style.height
    document.getElementById("zoom-label").textContent = state.zoom === "fit" ? "Ajustar" : Math.round(scale * 100) + "%"
    placeFrame()
  }

  function placeFrame() {
    const frame = document.getElementById("sel-frame")
    const item = project()
    const region = state.regions.find((entry) => entry.id === state.selection)
    const canvas = document.getElementById("stage-canvas")
    if (!frame || !item || !region) {
      if (frame) frame.hidden = true
      return
    }
    const ratio = M.RATIOS[item.ratio]
    const rect = canvas.getBoundingClientRect()
    const sx = rect.width / ratio.w
    const sy = rect.height / ratio.h
    frame.hidden = false
    frame.style.left = region.x * sx + "px"
    frame.style.top = region.y * sy + "px"
    frame.style.width = region.w * sx + "px"
    frame.style.height = region.h * sy + "px"
    const label = document.getElementById("sel-label")
    if (label) label.textContent = region.label || region.id
  }

  let thumbTimer = 0
  async function paintMain() {
    const item = project()
    const slide = currentSlide()
    if (!item || !slide || state.route !== "editor") return
    const token = ++state.paintToken
    const result = await M.paintCanvas(document.getElementById("stage-canvas"), item, slide, {
      scale: 1,
      slideIndex: state.slideIndex,
      progress: 1,
      isLast: state.slideIndex === item.slides.length - 1,
    })
    if (token !== state.paintToken) return
    state.regions = result.regions
    applyZoom()
    clearTimeout(thumbTimer)
    thumbTimer = setTimeout(paintThumbs, 40)
  }

  async function paintThumbs() {
    const item = project()
    if (!item) return
    ensureThumbs(false)
    const canvases = [...document.querySelectorAll("#thumbs canvas")]
    for (let i = 0; i < item.slides.length; i++) {
      if (!canvases[i]) break
      await M.paintCanvas(canvases[i], item, item.slides[i], { scale: 0.12, slideIndex: i, progress: 1, isLast: i === item.slides.length - 1 })
    }
  }

  function enterEditor() {
    fillSelects()
    const item = project()
    document.getElementById("editor-empty").hidden = Boolean(item)
    document.getElementById("editor-app").hidden = !item
    if (!item) return
    syncForm()
    ensureThumbs(true)
    paintMain()
    startMotion()
  }

  function readRoute() {
    const hash = location.hash.replace(/^#\/?/, "")
    const [name, id] = hash.split("/")
    if (name === "templates") state.route = "templates"
    else if (name === "projetos") state.route = "projetos"
    else if (name === "editor") state.route = "editor"
    else state.route = "home"
    if (id) state.projectId = id
    setNav()
    if (state.route === "editor") enterEditor()
    else renderLists()
  }

  function syncSlideLayout() {
    const slide = currentSlide()
    if (!slide) return
    const layout = slide.layoutId || "cover"
    setControl("slide-layout", layout)
    setControl("slide-source", slide.source || "")
    setControl("slide-metric", slide.metric || "")
    setControl("cta-tone", slide.ctaTone || "dark")
    const metricWrap = document.getElementById("metric-wrap")
    const toneWrap = document.getElementById("cta-tone-wrap")
    const itemsBox = document.getElementById("slide-items")
    if (metricWrap) metricWrap.hidden = layout !== "contexto-escuro"
    if (toneWrap) toneWrap.hidden = layout !== "cta-editorial"
    const needsItems = layout === "timeline-laranja" || layout === "timeline-clara" || layout === "infografico-passos"
    if (itemsBox) itemsBox.hidden = !needsItems
    const list = document.getElementById("item-list")
    if (!list || !needsItems || list.contains(document.activeElement)) return
    list.innerHTML = ""
    ;(slide.items || []).forEach((entry, index) => {
      const row = document.createElement("div")
      row.className = "item-row"
      row.innerHTML =
        '<input data-item-index="' + index + '" data-item-key="label" value="' + escapeHtml(entry.label || "") + '" placeholder="Rótulo / ano" />' +
        '<input data-item-index="' + index + '" data-item-key="text" value="' + escapeHtml(entry.text || "") + '" placeholder="Texto curto" />'
      list.appendChild(row)
    })
  }

  function onField(event) {
    const el = event.target
    if (!(el instanceof HTMLElement)) return
    const item = project()
    const slide = currentSlide()
    if (slide && el.dataset.itemIndex != null) {
      const entry = slide.items && slide.items[Number(el.dataset.itemIndex)]
      if (!entry) return
      entry[el.dataset.itemKey] = el.value
      scheduleSave()
      paintMain()
      return
    }
    if (slide && el.id === "anim-style") {
      slide.animationStyle = el.value
      scheduleSave()
      paintMain()
      startMotion()
      return
    }
    if (slide && (el.id === "slide-source" || el.id === "slide-metric" || el.id === "cta-tone" || el.id === "slide-layout")) {
      if (el.id === "slide-source") slide.source = el.value
      if (el.id === "slide-metric") slide.metric = el.value
      if (el.id === "cta-tone") slide.ctaTone = el.value === "orange" ? "orange" : "dark"
      if (el.id === "slide-layout") {
        slide.layoutId = el.value
        if ((el.value === "timeline-laranja" || el.value === "timeline-clara" || el.value === "infografico-passos") && !(slide.items && slide.items.length)) {
          slide.items = M.defaultItems(el.value)
        }
      }
      scheduleSave()
      syncSlideLayout()
      paintMain()
      return
    }
    if (!el.dataset.bind) return
    if (!item || !slide) return
    const path = el.dataset.bind
    let value = el.type === "checkbox" ? el.checked : el.value
    if (el.type === "range") value = Number(el.value)
    if (path === "prompt") item.prompt = value
    else if (path === "ratio") item.ratio = value
    else if (path === "format") item.format = value
    else if (path.indexOf("brand.") === 0) item.brand[path.slice(6)] = value
    else if (path === "slide.headline") {
      slide.headline = value
      renderChips()
    } else if (path === "slide.body") slide.body = value
    else if (path.indexOf("style.") === 0) {
      const style = activeStyle()
      const key = path.slice(6)
      style[key] = key === "font" ? value : el.type === "range" ? Number(value) : value
      if (key === "color") style.customColor = true
    } else if (path.indexOf("media.") === 0) {
      const target = state.mediaSide === "b" ? slide.mediaB || (slide.mediaB = M.defaultMedia()) : slide.media
      const key = path.slice(6)
      if (el.type === "checkbox") target[key] = el.checked
      else if (el.type === "range" || key === "speed" || key === "trimStart" || key === "clipDuration") target[key] = Number(value)
      else target[key] = value
    }
    else if (path.indexOf("colors.") === 0) {
      const key = path.slice(7)
      if (key === "overlayOpacity") slide.colors.overlayOpacity = Number(value)
      else slide.colors[key] = value
      if (key === "bg") {
        slide.colors.touched = true
        slide.colors.bg = value
      }
    } else if (path.indexOf("video.") === 0) {
      const key = path.slice(6)
      item.video[key] = el.type === "checkbox" ? el.checked : el.type === "range" ? Number(value) : value
    } else if (path.indexOf("news.") === 0) {
      item.news = item.news || { enabled: false, text: "" }
      const key = path.slice(5)
      item.news[key] = el.type === "checkbox" ? el.checked : value
    }
    item.updatedAt = Date.now()
    if (path === "style.size") document.getElementById("out-size").textContent = Math.round(Number(value))
    if (path === "style.lineHeight") document.getElementById("out-lh").textContent = Number(value).toFixed(2)
    if (path === "style.tracking") document.getElementById("out-track").textContent = Number(value).toFixed(1)
    if (path === "media.blur") document.getElementById("out-blur").textContent = Number(value).toFixed(1)
    if (path === "video.duration") document.getElementById("out-dur").textContent = Number(value).toFixed(1) + "s"
    if (path.indexOf("media.") === 0 || path.indexOf("style.") === 0) {
      document.querySelectorAll('[data-bind="' + path + '"]').forEach((peer) => {
        if (peer !== el) peer.value = el.value
      })
    }
    scheduleSave()
    paintMain()
  }

  function selectText(target) {
    state.textTarget = target
    state.selection = target
    document.getElementById("acc-text").classList.add("open")
    syncForm()
    placeFrame()
  }

  async function produce() {
    const item = project()
    if (!item) return
    const button = document.getElementById("produce-btn")
    button.disabled = true
    button.textContent = "Produzindo…"
    try {
      let result = null
      const claude = claudeSettings()
      if (claude.key) {
        try {
          result = await M.produceLLM(M.buildClaudePrompt(item), claude)
          toast("8 slides prontos com o Claude")
          setClaudeStatus(true, "Claude conectado")
        } catch (error) {
          toast((error && error.message) || "Não consegui falar com o Claude. Usei o motor local.")
          setClaudeStatus(false, "Claude sem resposta")
        }
      }
      if (!result) {
        const basis = item.news && item.news.enabled && item.news.text ? item.news.text : item.prompt
        result = M.produceLocal(basis, item.nonce || 0, item.templateId)
        toast("8 slides prontos")
      }
      applyGenerated(item, result)
      if (item.format === "video" || (item.news && item.news.enabled)) {
        item.format = "video"
        if (item.news && item.news.enabled) {
          item.video.newsBar = true
          item.video.newsBadge = true
        }
        const motions = ["pulso", "grade", "particulas"]
        item.slides.forEach((slide, index) => {
          slide.media.kind = slide.media.videoUrl ? "video" : "motion"
          slide.media.motion = slide.media.videoUrl ? "" : motions[index % motions.length]
          if (!slide.media.videoQuery) slide.media.videoQuery = M.suggestQuery(slide.headline)
        })
      }
      save()
      ensureThumbs(true)
      syncForm()
      await paintMain()
    } finally {
      button.disabled = false
      button.innerHTML = 'Produzir <span class="go" aria-hidden="true">↗</span>'
    }
  }

  function targetMedia() {
    const slide = currentSlide()
    if (!slide) return null
    if (state.mediaSide === "b") {
      slide.mediaB = Object.assign(M.defaultMedia(), slide.mediaB || {})
      return slide.mediaB
    }
    slide.media = Object.assign(M.defaultMedia(), slide.media || {})
    return slide.media
  }

  function armNews(item) {
    item.format = "video"
    item.video = Object.assign(item.video, {
      textAnim: "rise",
      transition: "fade",
      newsBar: true,
      newsBadge: true,
      badgeText: "NOTÍCIA",
      duration: 4,
    })
    item.news = { enabled: true, text: item.prompt || "" }
    const motions = ["pulso", "grade", "particulas"]
    item.slides.forEach((slide, index) => {
      slide.media = Object.assign(M.defaultMedia(), slide.media, {
        kind: "motion",
        motion: motions[index % motions.length],
        clipDuration: 4,
        videoQuery: M.suggestQuery(slide.headline),
      })
    })
  }

  function layoutNode(slide, id) {
    slide.layout = slide.layout || {}
    slide.layout[id] = slide.layout[id] || {}
    return slide.layout[id]
  }

  function syncPosition() {
    const slide = currentSlide()
    if (!slide || !document.getElementById("pos-element")) return
    slide.layout = slide.layout || {}
    slide.chrome = slide.chrome || {}
    const known = ["headline", "body", "card", "eyebrow", "author", "bar", "split"]
    if (known.indexOf(state.selection) >= 0) setControl("pos-element", state.selection)
    const id = document.getElementById("pos-element").value || "headline"
    const node = slide.layout[id] || {}
    const split = slide.layout.split || {}
    const style = id === "body" ? slide.bodyStyle : slide.headlineStyle
    setControl("pos-x", node.dx || 0)
    setControl("pos-y", node.dy || 0)
    setControl("pos-w", node.w || 88)
    setControl("pos-pad", node.pad == null ? 36 : node.pad)
    setControl("pos-radius", node.radius == null ? 28 : node.radius)
    setControl("pos-size", style ? style.size : 48)
    setControl("pos-fade", slide.layout.gradient == null ? 1 : slide.layout.gradient)
    setControl("pos-split-h", split.height == null ? 60 : split.height)
    setControl("pos-split-x", split.cut == null ? 50 : split.cut)
    setControl("pos-visible", node.visible !== false)
    setControl("pos-verified", slide.chrome.verified !== false)
    setControl("pos-divider", slide.chrome.divider !== false)
    setControl("pos-pill", slide.chrome.pillVisible !== false)
    setControl("chrome-left", slide.chrome.topLeft || "")
    setControl("chrome-center", slide.chrome.topCenter || "")
    setControl("chrome-right", slide.chrome.topRight || "")
    setControl("chrome-eyebrow", slide.chrome.eyebrow || "")
    setControl("chrome-pill", slide.chrome.pill || "")
    setControl("chrome-category", slide.chrome.category || "")
    setControl("chrome-card-color", slide.chrome.cardColor || "#F5F3EE")
    setControl("chrome-base-color", slide.chrome.baseColor || "#000000")
    const outs = {
      "out-pos-x": Math.round(node.dx || 0),
      "out-pos-y": Math.round(node.dy || 0),
      "out-pos-w": Math.round(node.w || 88),
      "out-pos-pad": Math.round(node.pad == null ? 36 : node.pad),
      "out-pos-radius": Math.round(node.radius == null ? 28 : node.radius),
      "out-pos-size": Math.round(style ? style.size : 48),
      "out-pos-fade": Number(slide.layout.gradient == null ? 1 : slide.layout.gradient).toFixed(2),
      "out-pos-split-h": Math.round(split.height == null ? 60 : split.height),
      "out-pos-split-x": Math.round(split.cut == null ? 50 : split.cut),
    }
    Object.keys(outs).forEach((key) => {
      const nodeOut = document.getElementById(key)
      if (nodeOut) nodeOut.textContent = outs[key]
    })
  }

  function applyPosition(el) {
    const slide = currentSlide()
    if (!slide) return
    const id = document.getElementById("pos-element").value || "headline"
    const node = layoutNode(slide, id)
    if (el.id === "pos-x") node.dx = Number(el.value)
    if (el.id === "pos-y") node.dy = Number(el.value)
    if (el.id === "pos-w") node.w = Number(el.value)
    if (el.id === "pos-pad") node.pad = Number(el.value)
    if (el.id === "pos-radius") node.radius = Number(el.value)
    if (el.id === "pos-size") {
      const style = id === "body" ? slide.bodyStyle : slide.headlineStyle
      if (style) style.size = Number(el.value)
    }
    if (el.id === "pos-fade") slide.layout.gradient = Number(el.value)
    if (el.id === "pos-split-h") layoutNode(slide, "split").height = Number(el.value)
    if (el.id === "pos-split-x") layoutNode(slide, "split").cut = Number(el.value)
    if (el.id === "pos-visible") node.visible = el.checked
    if (el.id === "pos-verified") slide.chrome.verified = el.checked
    if (el.id === "pos-divider") slide.chrome.divider = el.checked
    if (el.id === "pos-pill") slide.chrome.pillVisible = el.checked
    const chromeMap = {
      "chrome-left": "topLeft",
      "chrome-center": "topCenter",
      "chrome-right": "topRight",
      "chrome-eyebrow": "eyebrow",
      "chrome-pill": "pill",
      "chrome-category": "category",
      "chrome-card-color": "cardColor",
      "chrome-base-color": "baseColor",
    }
    if (chromeMap[el.id]) slide.chrome[chromeMap[el.id]] = el.value
    const out = document.getElementById("out-" + el.id)
    if (out) out.textContent = el.type === "range" && el.step && Number(el.step) < 1 ? Number(el.value).toFixed(2) : el.value
    scheduleSave()
    paintMain()
  }

  function showGuides(vertical, horizontal) {
    const gx = document.getElementById("guide-x")
    const gy = document.getElementById("guide-y")
    if (!gx || !gy) return
    gx.hidden = !vertical
    gy.hidden = !horizontal
    gx.style.left = "50%"
    gy.style.top = "50%"
  }

  function bindStage() {
    const canvas = document.getElementById("stage-canvas")
    canvas.addEventListener("pointerdown", (event) => {
      if (!project()) return
      const point = canvasPoint(event)
      const found = hit(point)
      if (found && found.id === "copy-prompt") {
        const text = (currentSlide() && currentSlide().body) || ""
        if (navigator.clipboard && text) navigator.clipboard.writeText(text).catch(function () {})
        toast("Prompt copiado")
        return
      }
      state.selection = found ? found.id : null
      state.mediaSide = found && found.id === "photo-right" ? "b" : "a"
      if (found && (found.id === "headline" || found.id === "body")) selectText(found.id)
      else {
        document.getElementById("media-float").hidden = !(found && (found.id === "media" || found.id === "photo-left" || found.id === "photo-right"))
        document.getElementById("acc-pos").classList.add("open")
        syncPosition()
        placeFrame()
      }
      if (!found) return
      const id = found.id === "photo-left" || found.id === "photo-right" ? "split" : found.id
      const node = layoutNode(currentSlide(), id)
      const media = found.id === "photo-right" ? (currentSlide().mediaB || M.defaultMedia()) : currentSlide().media
      state.drag = {
        pointer: event.pointerId,
        id: found.id,
        x: point.x,
        y: point.y,
        dx: node.dx || 0,
        dy: node.dy || 0,
        mx: media.x || 0,
        my: media.y || 0,
        box: found,
        moved: false,
      }
      canvas.setPointerCapture(event.pointerId)
    })
    canvas.addEventListener("pointermove", (event) => {
      const drag = state.drag
      if (!drag || drag.pointer !== event.pointerId) return
      const point = canvasPoint(event)
      const dx = point.x - drag.x
      const dy = point.y - drag.y
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 4) return
      drag.moved = true
      const slide = currentSlide()
      const ratio = M.RATIOS[project().ratio]
      if (drag.id === "split") {
        layoutNode(slide, "split").cut = Math.max(20, Math.min(80, (point.x / ratio.w) * 100))
        showGuides(false, false)
      } else if (drag.id === "photo-left" || drag.id === "photo-right") {
        const media = drag.id === "photo-right" ? (slide.mediaB = slide.mediaB || M.defaultMedia()) : slide.media
        media.x = drag.mx + dx / ratio.w
        media.y = drag.my + dy / ratio.h
        showGuides(false, false)
      } else {
        let nx = drag.box.x + dx
        let ny = drag.box.y + dy
        const cx = nx + drag.box.w / 2
        const cy = ny + drag.box.h / 2
        let snapX = false
        let snapY = false
        if (Math.abs(cx - ratio.w / 2) < 18) {
          nx += ratio.w / 2 - cx
          snapX = true
        }
        if (Math.abs(cy - ratio.h / 2) < 18) {
          ny += ratio.h / 2 - cy
          snapY = true
        }
        const node = layoutNode(slide, drag.id)
        node.dx = drag.dx + (nx - drag.box.x)
        node.dy = drag.dy + (ny - drag.box.y)
        showGuides(snapX, snapY)
      }
      paintMain()
    })
    function endDrag(event) {
      if (!state.drag || (event && state.drag.pointer !== event.pointerId)) return
      if (state.drag.moved) scheduleSave()
      state.drag = null
      showGuides(false, false)
      syncPosition()
    }
    canvas.addEventListener("pointerup", endDrag)
    canvas.addEventListener("pointercancel", endDrag)
  }

  function canvasPoint(event) {
    const canvas = document.getElementById("stage-canvas")
    const rect = canvas.getBoundingClientRect()
    const ratio = M.RATIOS[project().ratio]
    return {
      x: ((event.clientX - rect.left) / rect.width) * ratio.w,
      y: ((event.clientY - rect.top) / rect.height) * ratio.h,
    }
  }

  function hit(point) {
    const regions = state.regions.slice().reverse()
    return regions.find((region) => point.x >= region.x && point.x <= region.x + region.w && point.y >= region.y && point.y <= region.y + region.h) || null
  }

  function beginInline() {
    const region = state.regions.find((entry) => entry.id === state.selection)
    const slide = currentSlide()
    if (!region || !slide || (state.selection !== "headline" && state.selection !== "body")) return
    const box = document.getElementById("inline-edit")
    const canvas = document.getElementById("stage-canvas")
    const ratio = M.RATIOS[project().ratio]
    const sx = canvas.getBoundingClientRect().width / ratio.w
    const sy = canvas.getBoundingClientRect().height / ratio.h
    box.hidden = false
    box.style.left = region.x * sx + "px"
    box.style.top = region.y * sy + "px"
    box.style.width = region.w * sx + "px"
    box.style.height = Math.max(48, region.h * sy) + "px"
    box.value = state.selection === "body" ? slide.body : slide.headline
    box.focus()
  }

  function startMotion() {
    if (state.motionOn) return
    state.motionOn = true
    const tick = async (now) => {
      if (!state.motionOn) return
      const item = project()
      const slide = currentSlide()
      if (state.route === "editor" && item && slide && slide.animationStyle && !state.playing) {
        const canvas = document.getElementById("stage-canvas")
        if (canvas && canvas.width) {
          const ratio = M.RATIOS[item.ratio]
          const ctx = canvas.getContext("2d")
          ctx.setTransform(1, 0, 0, 1, 0, 0)
          M.paint(ctx, item, slide, ratio.w, ratio.h, {
            img: await M.loadImage(slide.media && slide.media.src),
            imgB: await M.loadImage(slide.mediaB && slide.mediaB.src),
            avatar: await M.loadImage(item.brand && item.brand.avatar),
            animate: true,
            time: now / 1000,
            slideIndex: state.slideIndex,
            progress: 1,
            isLast: state.slideIndex === item.slides.length - 1,
          })
        }
      }
      state.motionRaf = requestAnimationFrame(tick)
    }
    state.motionRaf = requestAnimationFrame(tick)
  }

  function stopPlayback() {
    state.playing = false
    if (state.raf) cancelAnimationFrame(state.raf)
    const button = document.getElementById("video-play")
    if (button) button.textContent = "▶ Play"
  }

  function snapshotCanvas(source) {
    const copy = document.createElement("canvas")
    copy.width = source.width
    copy.height = source.height
    copy.getContext("2d").drawImage(source, 0, 0)
    return copy
  }

  function blendTransition(ctx, current, previous, kind, time, w, h) {
    if (!previous || kind === "cut" || time >= 0.45) return
    const e = 1 - Math.pow(1 - Math.min(1, time / 0.45), 3)
    const shot = snapshotCanvas(current)
    ctx.save()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.globalAlpha = 1
    if (kind === "slide") {
      ctx.drawImage(previous, -e * w, 0, w, h)
      ctx.drawImage(shot, (1 - e) * w, 0, w, h)
    } else if (kind === "kenburns") {
      ctx.drawImage(previous, 0, 0, w, h)
      const sc = 1.08 - 0.08 * e
      ctx.globalAlpha = e
      ctx.drawImage(shot, (w - w * sc) / 2, (h - h * sc) / 2, w * sc, h * sc)
    } else {
      ctx.drawImage(previous, 0, 0, w, h)
      ctx.globalAlpha = e
      ctx.drawImage(shot, 0, 0, w, h)
    }
    ctx.restore()
  }

  function togglePlayback(all) {
    if (state.playing) {
      stopPlayback()
      return
    }
    const item = project()
    const slide = currentSlide()
    if (!item || !slide) return
    state.playing = true
    state.playAll = all
    state.playOrigin = performance.now()
    const button = document.getElementById("video-play")
    if (button) button.textContent = "⏸ Pausar"
    const cache = new Map()
    let busy = false
    let previous = null
    const tick = async (now) => {
      if (!state.playing) return
      if (busy) {
        state.raf = requestAnimationFrame(tick)
        return
      }
      busy = true
      const current = project()
      const activeBefore = current && current.slides[state.slideIndex]
      if (!current || !activeBefore) {
        busy = false
        stopPlayback()
        return
      }
      const clip = (activeBefore.media && activeBefore.media.clipDuration) || current.video.duration || 4
      const time = (now - state.playOrigin) / 1000
      if (time >= clip) {
        const canvasNow = document.getElementById("stage-canvas")
        if (state.playAll && state.slideIndex < current.slides.length - 1 && canvasNow.width) previous = snapshotCanvas(canvasNow)
        if (state.playAll && state.slideIndex < current.slides.length - 1) {
          state.slideIndex += 1
          state.playOrigin = now
          ensureThumbs(false)
          syncForm()
        } else {
          busy = false
          stopPlayback()
          return
        }
      }
      const active = current.slides[state.slideIndex]
      const src = active.media && active.media.kind === "video" ? active.media.videoUrl : ""
      if (src && M.videoEl) {
        const video = M.videoEl(src)
        if (video.paused) video.play().catch(function () {})
      }
      if (!cache.has(active.id)) {
        cache.set(active.id, {
          img: await M.loadImage(active.media && active.media.src),
          imgB: await M.loadImage(active.mediaB && active.mediaB.src),
          avatar: await M.loadImage(current.brand && current.brand.avatar),
        })
      }
      if (!state.playing) {
        busy = false
        return
      }
      const loaded = cache.get(active.id)
      const ratio = M.RATIOS[current.ratio]
      const canvas = document.getElementById("stage-canvas")
      const ctx = canvas.getContext("2d")
      const live = Math.max(0, (performance.now() - state.playOrigin) / 1000)
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      M.paint(ctx, current, active, ratio.w, ratio.h, {
        img: loaded.img,
        imgB: loaded.imgB,
        avatar: loaded.avatar,
        animate: true,
        time: live,
        progress: Math.min(1, live / clip),
        slideIndex: state.slideIndex,
        isLast: state.slideIndex === current.slides.length - 1,
      })
      if (previous && state.slideIndex > 0) blendTransition(ctx, canvas, previous, (current.video && current.video.transition) || "fade", live, ratio.w, ratio.h)
      busy = false
      if (state.playing) state.raf = requestAnimationFrame(tick)
    }
    state.raf = requestAnimationFrame(tick)
  }

  function recorderMime() {
    const types = ["video/mp4;codecs=avc1.42E01E", "video/mp4;codecs=avc1", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"]
    return types.find((type) => window.MediaRecorder && MediaRecorder.isTypeSupported(type)) || "video/webm"
  }

  async function recordAnimated(indexes) {
    const item = project()
    if (!item || typeof MediaRecorder === "undefined" || !HTMLCanvasElement.prototype.captureStream) {
      toast("Este navegador não grava vídeo no canvas.")
      return null
    }
    showJob("Renderizando vídeo")
    const ratio = M.RATIOS[item.ratio]
    const canvas = document.createElement("canvas")
    canvas.width = ratio.w
    canvas.height = ratio.h
    canvas.style.cssText = "position:fixed;left:-9000px;top:0"
    document.body.appendChild(canvas)
    const ctx = canvas.getContext("2d")
    const mime = recorderMime()
    const stream = canvas.captureStream(30)
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 5000000 })
    const chunks = []
    rec.ondataavailable = (event) => { if (event.data && event.data.size) chunks.push(event.data) }
    const stopped = new Promise((resolve) => { rec.onstop = resolve })
    const plans = indexes.map((index) => {
      const slide = item.slides[index]
      const dur = (slide.media && slide.media.clipDuration) || item.video.duration || 4
      return { index, frames: Math.max(8, Math.round(dur * 30)), dur }
    })
    const total = plans.reduce((sum, plan) => sum + plan.frames, 0)
    let frame = 0
    let previous = null
    rec.start(200)
    for (const plan of plans) {
      const slide = item.slides[plan.index]
      const img = await M.loadImage(slide.media && slide.media.src)
      const imgB = await M.loadImage(slide.mediaB && slide.mediaB.src)
      const avatar = await M.loadImage(item.brand && item.brand.avatar)
      const src = slide.media && slide.media.kind === "video" ? slide.media.videoUrl : ""
      const video = src && M.videoEl ? M.videoEl(src) : null
      if (video && video.readyState < 2) {
        await new Promise((resolve) => {
          const done = () => { video.removeEventListener("loadeddata", done); resolve() }
          video.addEventListener("loadeddata", done)
          setTimeout(done, 2500)
        })
      }
      if (video) {
        video.muted = slide.media.muted !== false
        video.playbackRate = Number(slide.media.speed) || 1
        try { video.currentTime = slide.media.trimStart || 0 } catch (error) {}
        video.play().catch(function () {})
      }
      for (let f = 0; f < plan.frames; f++) {
        const time = f / 30
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        M.paint(ctx, item, slide, ratio.w, ratio.h, {
          img, imgB, avatar,
          animate: true,
          time,
          progress: (f + 1) / plan.frames,
          slideIndex: plan.index,
          isLast: plan.index === item.slides.length - 1,
        })
        if (previous && plans.length > 1) blendTransition(ctx, canvas, previous, (item.video && item.video.transition) || "fade", time, ratio.w, ratio.h)
        frame += 1
        if (frame % 6 === 0) setJob(frame / total, "Renderizando vídeo")
        await frameWait()
      }
      previous = snapshotCanvas(canvas)
      if (video) video.pause()
    }
    await sleep(160)
    rec.stop()
    await stopped
    stream.getTracks().forEach((track) => track.stop())
    canvas.remove()
    const type = mime.indexOf("mp4") >= 0 ? "video/mp4" : "video/webm"
    const blob = new Blob(chunks, { type })
    if (!blob.size) throw new Error("Vídeo vazio")
    const name = slug(item.name) + (indexes.length === 1 ? "-slide-" + String(indexes[0] + 1).padStart(2, "0") : "") + (type === "video/mp4" ? ".mp4" : ".webm")
    download(blob, name)
    hideJob()
    toast(indexes.length === 1 ? "Vídeo do slide pronto" : "Vídeo completo pronto")
    return blob
  }

  async function searchPexels() {
    const key = document.getElementById("pexels-key").value.trim()
    try { localStorage.setItem("ultra.maquina.pexels", key) } catch (error) {}
    const query = document.getElementById("video-query").value.trim() || "news"
    if (!key) {
      toast("Sem chave do Pexels. Abra a busca no site e baixe o clipe.")
      return
    }
    const host = document.getElementById("pexels-results")
    host.innerHTML = ""
    try {
      const response = await fetch("https://api.pexels.com/videos/search?query=" + encodeURIComponent(query) + "&per_page=6&orientation=portrait", {
        headers: { Authorization: key },
      })
      const payload = await response.json()
      if (!response.ok) throw new Error((payload && payload.error) || "O Pexels recusou a busca.")
      ;(payload.videos || []).forEach((video) => {
        const file = (video.video_files || []).find((item) => item.file_type === "video/mp4") || (video.video_files || [])[0]
        if (!file) return
        const button = document.createElement("button")
        button.type = "button"
        button.className = "btn btn-ghost"
        button.dataset.action = "pexels-use"
        button.dataset.src = file.link
        button.textContent = ((video.user && video.user.name) || "Clipe") + " · " + Math.round(video.duration || 0) + "s"
        host.appendChild(button)
      })
      if (!host.children.length) toast("Nenhum clipe encontrado para esse termo.")
    } catch (error) {
      toast((error && error.message) || "Não consegui buscar no Pexels.")
    }
  }

  async function blobOf(slide, index, total) {
    const canvas = document.createElement("canvas")
    await M.paintCanvas(canvas, project(), slide, { scale: 1, isLast: index === total - 1 })
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"))
    if (!blob || !blob.size) throw new Error("PNG vazio")
    return blob
  }

  async function exportPng() {
    const item = project()
    const blob = await blobOf(currentSlide(), state.slideIndex, item.slides.length)
    download(blob, "slide-" + String(state.slideIndex + 1).padStart(2, "0") + ".png")
    toast("PNG do slide " + (state.slideIndex + 1))
    return blob
  }

  async function exportZip() {
    const item = project()
    showJob("Empacotando imagens")
    const files = []
    for (let i = 0; i < item.slides.length; i++) {
      setJob(i / item.slides.length)
      const blob = await blobOf(item.slides[i], i, item.slides.length)
      files.push({ name: "slide-" + String(i + 1).padStart(2, "0") + ".png", data: new Uint8Array(await blob.arrayBuffer()) })
      await sleep(10)
    }
    const zipped = M.zip(files)
    const blob = new Blob([zipped], { type: "application/zip" })
    download(blob, slug(item.name) + ".zip")
    hideJob()
    toast("ZIP com " + files.length + " slides")
    return blob
  }

  function frameWait() {
    return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  }

  async function exportVideo() {
    const item = project()
    if (typeof MediaRecorder === "undefined" || !HTMLCanvasElement.prototype.captureStream) {
      toast("Este navegador não grava vídeo no canvas.")
      return null
    }
    showJob("Renderizando vídeo")
    const ratio = M.RATIOS[item.ratio]
    const canvas = document.createElement("canvas")
    canvas.width = ratio.w
    canvas.height = ratio.h
    canvas.style.cssText = "position:fixed;left:-9000px;top:0"
    document.body.appendChild(canvas)
    const ctx = canvas.getContext("2d")
    const loaded = []
    const loadedB = []
    for (const slide of item.slides) {
      loaded.push(await M.loadImage(slide.media && slide.media.src))
      loadedB.push(await M.loadImage(slide.mediaB && slide.mediaB.src))
    }
    const buffers = []
    for (let i = 0; i < item.slides.length; i++) {
      const buffer = document.createElement("canvas")
      buffer.width = ratio.w
      buffer.height = ratio.h
      M.paint(buffer.getContext("2d"), item, item.slides[i], ratio.w, ratio.h, { img: loaded[i], imgB: loadedB[i], isLast: i === item.slides.length - 1, ken: 0 })
      buffers.push(buffer)
      setJob((i + 1) / item.slides.length * 0.2, "Preparando quadros")
    }
    const fps = 30
    const hold = Math.max(8, Math.round(Number(item.video.duration || 2.5) * fps))
    const kind = item.video.transition || "slide"
    const trans = kind === "cut" ? 0 : 12
    const total = item.slides.length * hold + Math.max(0, item.slides.length - 1) * trans
    let mime = "video/webm"
    if (window.MediaRecorder.isTypeSupported("video/webm;codecs=vp9")) mime = "video/webm;codecs=vp9"
    else if (window.MediaRecorder.isTypeSupported("video/webm;codecs=vp8")) mime = "video/webm;codecs=vp8"
    else if (window.MediaRecorder.isTypeSupported("video/mp4")) mime = "video/mp4"
    const stream = canvas.captureStream(fps)
    let audio = null
    if (item.video.audio) {
      audio = new Audio(item.video.audio)
      try {
        await audio.play()
        const captured = audio.captureStream ? audio.captureStream() : null
        if (captured) captured.getAudioTracks().forEach((track) => stream.addTrack(track))
      } catch (error) {
        audio = null
      }
    }
    const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 5500000 })
    const chunks = []
    rec.ondataavailable = (event) => { if (event.data && event.data.size) chunks.push(event.data) }
    const stopped = new Promise((resolve) => { rec.onstop = resolve })
    ctx.drawImage(buffers[0], 0, 0)
    rec.start(200)
    await frameWait()
    let frame = 0
    for (let i = 0; i < item.slides.length; i++) {
      for (let f = 0; f < hold; f++) {
        if (kind === "kenburns") {
          M.paint(ctx, item, item.slides[i], ratio.w, ratio.h, { img: loaded[i], imgB: loadedB[i], isLast: i === item.slides.length - 1, ken: f / hold })
        } else ctx.drawImage(buffers[i], 0, 0)
        frame += 1
        if (frame % 6 === 0) setJob(0.2 + 0.75 * (frame / total), "Renderizando vídeo")
        await frameWait()
      }
      if (i < item.slides.length - 1 && trans) {
        for (let f = 1; f <= trans; f++) {
          const p = f / trans
          ctx.setTransform(1, 0, 0, 1, 0, 0)
          ctx.clearRect(0, 0, ratio.w, ratio.h)
          if (kind === "slide") {
            ctx.drawImage(buffers[i], -p * ratio.w, 0)
            ctx.drawImage(buffers[i + 1], (1 - p) * ratio.w, 0)
          } else {
            ctx.globalAlpha = 1 - p
            ctx.drawImage(buffers[i], 0, 0)
            ctx.globalAlpha = p
            ctx.drawImage(buffers[i + 1], 0, 0)
            ctx.globalAlpha = 1
          }
          frame += 1
          await frameWait()
        }
      }
    }
    await sleep(180)
    rec.stop()
    await stopped
    stream.getTracks().forEach((track) => track.stop())
    if (audio) audio.pause()
    canvas.remove()
    const type = mime.indexOf("mp4") >= 0 ? "video/mp4" : "video/webm"
    const blob = new Blob(chunks, { type })
    if (!blob.size) throw new Error("Vídeo vazio")
    download(blob, slug(item.name) + (type === "video/mp4" ? ".mp4" : ".webm"))
    hideJob()
    toast("Vídeo pronto")
    return blob
  }

  function exportJson() {
    const copy = JSON.parse(JSON.stringify(project()))
    const blob = new Blob([JSON.stringify(copy, null, 2)], { type: "application/json" })
    download(blob, slug(copy.name) + ".json")
    toast("Projeto exportado")
  }

  function importJson(file) {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result))
        if (!data || !Array.isArray(data.slides) || !data.templateId) throw new Error("Arquivo sem slides")
        data.id = uid()
        data.updatedAt = Date.now()
        data.createdAt = data.createdAt || Date.now()
        if (!data.brand) data.brand = { handle: "@marca", name: "Marca", tag: "", showSwipe: true, lock: false }
        if (!data.video) data.video = { duration: 2.8, transition: "slide", fps: 30, audio: "", audioName: "" }
        state.data.projects.unshift(data)
        save()
        openEditor(data.id)
        toast("Projeto importado")
      } catch (error) {
        toast("JSON inválido")
      }
    }
    reader.readAsText(file)
  }

  async function runPreview() {
    const item = state.previewProject
    if (!item) return
    state.previewStop = false
    const canvas = document.getElementById("preview-canvas")
    const play = document.getElementById("preview-play")
    while (!state.previewStop) {
      const index = state.previewIndex % item.slides.length
      await M.paintCanvas(canvas, item, item.slides[index], { scale: 0.45, isLast: index === item.slides.length - 1 })
      document.getElementById("preview-title").textContent = item.name + "  ·  " + (index + 1) + "/" + item.slides.length
      const started = performance.now()
      const hold = ((item.video && item.video.duration) || 2.4) * 1000
      while (!state.previewStop && performance.now() - started < hold) {
        if (!state.previewPlaying) {
          play.textContent = "Play"
          await sleep(80)
          continue
        }
        play.textContent = "Pausar"
        await sleep(40)
      }
      if (state.previewStop || !state.previewPlaying) continue
      const next = (index + 1) % item.slides.length
      await animatePreview(item, index, next)
      state.previewIndex = next
    }
  }

  async function animatePreview(item, from, to) {
    const canvas = document.getElementById("preview-canvas")
    const a = document.createElement("canvas")
    const b = document.createElement("canvas")
    await M.paintCanvas(a, item, item.slides[from], { scale: 0.45, isLast: from === item.slides.length - 1 })
    await M.paintCanvas(b, item, item.slides[to], { scale: 0.45, isLast: to === item.slides.length - 1 })
    canvas.width = a.width
    canvas.height = a.height
    const ctx = canvas.getContext("2d")
    const kind = (item.video && item.video.transition) || "fade"
    const frames = kind === "cut" ? 1 : 12
    for (let f = 0; f <= frames; f++) {
      if (state.previewStop) return
      const p = f / frames
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      if (kind === "slide") {
        ctx.drawImage(a, -p * canvas.width, 0)
        ctx.drawImage(b, (1 - p) * canvas.width, 0)
      } else if (kind === "cut") ctx.drawImage(b, 0, 0)
      else {
        ctx.globalAlpha = 1 - p
        ctx.drawImage(a, 0, 0)
        ctx.globalAlpha = p
        ctx.drawImage(b, 0, 0)
        ctx.globalAlpha = 1
      }
      await new Promise((resolve) => requestAnimationFrame(resolve))
    }
  }

  function openPreview(item) {
    state.previewProject = item
    state.previewIndex = 0
    state.previewPlaying = true
    state.previewStop = true
    document.getElementById("preview").hidden = false
    document.getElementById("preview-play").textContent = "Pausar"
    runPreview()
  }

  function closePreview() {
    state.previewStop = true
    state.previewPlaying = false
    document.getElementById("preview").hidden = true
  }

  function onClick(event) {
    const el = event.target.closest("[data-action]")
    if (!el) {
      if (!event.target.closest(".export-wrap")) document.getElementById("export-menu").hidden = true
      return
    }
    const action = el.dataset.action
    const item = project()
    if (action === "shell") {
      const next = document.documentElement.dataset.shell === "light" ? "dark" : "light"
      applyShell(next)
    } else if (action === "sort") {
      state.sort = el.dataset.sort
      renderLists()
    } else if (action === "open-modal") openModal()
    else if (action === "close-modal") closeModal()
    else if (action === "cat") {
      state.modalCat = el.dataset.cat
      renderCats()
      renderModalGrid()
    } else if (action === "pick-template") {
      state.modalTemplate = el.dataset.id
      renderModalGrid()
    } else if (action === "use-template") {
      event.stopPropagation()
      createFrom(el.dataset.id, "")
    } else if (action === "preview-template") {
      event.stopPropagation()
      openPreview(demoProject(M.templateById(el.dataset.id)))
    } else if (action === "create") {
      if (!state.modalTemplate) return
      createFrom(state.modalTemplate, document.getElementById("modal-name").value)
    } else if (action === "open-project") openEditor(el.dataset.id)
    else if (action === "dup-project") {
      const source = state.data.projects.find((entry) => entry.id === el.dataset.id)
      const copy = JSON.parse(JSON.stringify(source))
      copy.id = uid()
      copy.name = source.name + " cópia"
      copy.createdAt = Date.now()
      copy.updatedAt = Date.now()
      state.data.projects.unshift(copy)
      save()
      renderLists()
      toast("Projeto duplicado")
    } else if (action === "del-project") {
      if (!confirm("Excluir este projeto?")) return
      state.data.projects = state.data.projects.filter((entry) => entry.id !== el.dataset.id)
      if (state.projectId === el.dataset.id) state.projectId = null
      save()
      renderLists()
    } else if (action === "acc") document.getElementById(el.dataset.acc).classList.toggle("open")
    else if (action === "produce") produce()
    else if (action === "reheadline") {
      item.nonce = (item.nonce || 0) + 1
      const next = M.reheadline(item.prompt, item.nonce)
      const cover = item.slides[0]
      if (cover) {
        cover.headline = next.headline
        cover.highlight = next.highlight
        if (next.body) cover.body = next.body
      }
      state.slideIndex = 0
      scheduleSave()
      syncForm()
      paintMain()
    } else if (action === "text-target") selectText(el.dataset.target)
    else if (action === "style-toggle") {
      const style = activeStyle()
      style[el.dataset.key] = !style[el.dataset.key]
      scheduleSave()
      syncForm()
      paintMain()
    } else if (action === "align") {
      activeStyle().align = el.dataset.align
      scheduleSave()
      syncForm()
      paintMain()
    } else if (action === "pick-chip") {
      const word = el.dataset.word
      const current = currentSlide()
      const safe = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      if (!new RegExp("\\*" + safe + "\\*", "i").test(current.headline)) {
        current.headline = current.headline.replace(new RegExp(safe, "i"), function (match) { return "*" + match + "*" })
      }
      current.highlight = word
      scheduleSave()
      syncForm()
      paintMain()
    } else if (action === "mark-selection") {
      const area = document.getElementById("text-headline")
      const start = area.selectionStart
      const end = area.selectionEnd
      if (start === end) {
        toast("Selecione um trecho da headline")
        return
      }
      const value = area.value
      area.value = value.slice(0, start) + "*" + value.slice(start, end) + "*" + value.slice(end)
      currentSlide().headline = area.value
      scheduleSave()
      syncForm()
      paintMain()
    } else if (action === "center-x") {
      const id = document.getElementById("pos-element").value
      const region = state.regions.find((entry) => entry.id === id)
      const ratio = M.RATIOS[item.ratio]
      if (region) {
        const node = layoutNode(currentSlide(), id)
        node.dx = (node.dx || 0) + (ratio.w / 2 - (region.x + region.w / 2))
        scheduleSave()
        syncPosition()
        paintMain()
      }
    } else if (action === "reset-layout") {
      const template = M.templateById(item.templateId)
      currentSlide().layout = JSON.parse(JSON.stringify(template.layout || { gradient: 1 }))
      scheduleSave()
      syncPosition()
      paintMain()
      toast("Posições resetadas")
    } else if (action === "upload-left" || action === "upload-right") {
      state.splitSide = action === "upload-right" ? "right" : "left"
      state.mediaSide = action === "upload-right" ? "b" : "a"
      syncForm()
      document.getElementById("split-file").click()
    } else if (action === "pick-photo") {
      currentSlide().media.src = el.dataset.src
      state.selection = "media"
      scheduleSave()
      syncForm()
      paintMain()
    } else if (action === "remove-photo") {
      currentSlide().media.src = ""
      scheduleSave()
      paintMain()
    } else if (action === "swap-photo") {
      document.getElementById("acc-media").classList.add("open")
      document.getElementById("photo-file").click()
    } else if (action === "pick-audio") {
      document.getElementById("audio-file").click()
    } else if (action === "apply-media") {
      const media = JSON.parse(JSON.stringify(currentSlide().media))
      item.slides.forEach((slide) => { slide.media = JSON.parse(JSON.stringify(media)) })
      scheduleSave()
      paintMain()
      toast("Mídia aplicada em todos os slides")
    } else if (action === "apply-brand") {
      item.brand.bg = document.getElementById("brand-bg").value
      item.brand.text = document.getElementById("brand-text").value
      item.brand.accent = document.getElementById("brand-accent").value
      item.brand.lock = true
      item.slides.forEach((slide) => {
        slide.colors.bg = item.brand.bg
        slide.colors.touched = true
        slide.headlineStyle.color = item.brand.text
        slide.headlineStyle.customColor = true
        slide.bodyStyle.color = item.brand.text
        slide.bodyStyle.customColor = true
      })
      scheduleSave()
      syncForm()
      paintMain()
      toast("Paleta aplicada em todos os slides")
    } else if (action === "theme") {
      item.theme = el.dataset.theme
      const template = M.templateById(item.templateId)
      const pal = template.palettes[item.theme] || template.palettes.dark
      if (item.brand.lock) {
        item.brand.bg = pal.bg
        item.brand.text = pal.text
        item.slides.forEach((slide) => {
          slide.colors.bg = pal.bg
          if (slide.headlineStyle.customColor) slide.headlineStyle.color = pal.text
          if (slide.bodyStyle.customColor) slide.bodyStyle.color = pal.text
        })
      }
      scheduleSave()
      syncForm()
      paintMain()
    } else if (action === "zoom") {
      const ratio = M.RATIOS[item.ratio]
      const stage = document.getElementById("stage")
      const fit = Math.min((stage.clientWidth - 28) / ratio.w, (stage.clientHeight - 28) / ratio.h)
      const current = state.zoom === "fit" ? fit : state.zoom
      state.zoom = Math.max(0.12, Math.min(1.4, current + Number(el.dataset.dir) * 0.08))
      applyZoom()
    } else if (action === "zoom-100") {
      state.zoom = 1
      applyZoom()
    } else if (action === "zoom-fit") {
      state.zoom = "fit"
      applyZoom()
    } else if (action === "select-slide") {
      state.slideIndex = Number(el.dataset.index)
      state.selection = null
      ensureThumbs(false)
      syncForm()
      paintMain()
    } else if (action === "item-add" || action === "item-remove") {
      const slide = currentSlide()
      if (!slide) return
      slide.items = slide.items || []
      if (action === "item-add" && slide.items.length < 6) slide.items.push({ label: "", text: "" })
      if (action === "item-remove" && slide.items.length > 1) slide.items.pop()
      scheduleSave()
      syncSlideLayout()
      paintMain()
    } else if (action === "add-slide") {
      const template = M.templateById(item.templateId)
      const copy = { role: "point", layout: "contexto-escuro", kicker: String(item.slides.length + 1).padStart(2, "0"), headline: "Novo ponto do carrossel", highlight: "ponto", body: "Desenvolva este quadro com um exemplo concreto." }
      item.slides.push(makeSlide(template, copy, item.slides.length))
      state.slideIndex = item.slides.length - 1
      scheduleSave()
      ensureThumbs(true)
      syncForm()
      paintMain()
    } else if (action === "slide-up" || action === "slide-down") {
      const index = Number(el.dataset.index)
      const next = index + (action === "slide-up" ? -1 : 1)
      if (next < 0 || next >= item.slides.length) return
      const [moved] = item.slides.splice(index, 1)
      item.slides.splice(next, 0, moved)
      state.slideIndex = next
      scheduleSave()
      ensureThumbs(true)
      syncForm()
      paintMain()
    } else if (action === "slide-dup") {
      const index = Number(el.dataset.index)
      const copy = JSON.parse(JSON.stringify(item.slides[index]))
      copy.id = uid()
      item.slides.splice(index + 1, 0, copy)
      state.slideIndex = index + 1
      scheduleSave()
      ensureThumbs(true)
      syncForm()
      paintMain()
    } else if (action === "slide-del") {
      if (item.slides.length < 2) {
        toast("O carrossel precisa de pelo menos um slide")
        return
      }
      item.slides.splice(Number(el.dataset.index), 1)
      state.slideIndex = Math.max(0, Math.min(state.slideIndex, item.slides.length - 1))
      scheduleSave()
      ensureThumbs(true)
      syncForm()
      paintMain()
    } else if (action === "preview") openPreview(item)
    else if (action === "save") {
      const ok = save()
      const button = document.getElementById("save-btn")
      if (!ok) return
      button.textContent = "Salvo"
      button.classList.add("is-saved")
      setTimeout(() => {
        button.textContent = "Salvar"
        button.classList.remove("is-saved")
      }, 1400)
    } else if (action === "export-toggle") {
      const menu = document.getElementById("export-menu")
      menu.hidden = !menu.hidden
      el.setAttribute("aria-expanded", menu.hidden ? "false" : "true")
    } else if (action === "modal-format") {
      state.modalFormat = el.dataset.format === "video" ? "video" : "static"
      document.querySelectorAll("#modal-format button").forEach((button) => {
        button.classList.toggle("on", button.dataset.format === state.modalFormat)
      })
    } else if (action === "media-side") {
      state.mediaSide = el.dataset.side === "b" ? "b" : "a"
      syncForm()
      paintMain()
    } else if (action === "media-kind") {
      const media = targetMedia()
      if (!media) return
      media.kind = el.dataset.kind
      if (media.kind === "photo") media.motion = ""
      scheduleSave()
      syncForm()
      paintMain()
    } else if (action === "upload-video") document.getElementById("video-file").click()
    else if (action === "use-video-url") {
      const media = targetMedia()
      const url = document.getElementById("video-url").value.trim()
      if (!media || !url) return
      media.kind = "video"
      media.videoUrl = url
      media.motion = ""
      scheduleSave()
      paintMain()
      toast("Vídeo da URL aplicado neste slide")
    } else if (action === "motion") {
      const media = targetMedia()
      if (!media) return
      media.kind = "motion"
      media.motion = el.dataset.motion
      media.videoUrl = ""
      scheduleSave()
      syncForm()
      paintMain()
    } else if (action === "open-pexels" || action === "open-pixabay") {
      const query = encodeURIComponent(document.getElementById("video-query").value.trim() || "news")
      const href = action === "open-pexels"
        ? "https://www.pexels.com/search/videos/" + query + "/"
        : "https://pixabay.com/videos/search/" + query + "/"
      window.open(href, "_blank", "noopener")
    } else if (action === "pexels-search") searchPexels()
    else if (action === "pexels-use") {
      const media = targetMedia()
      if (!media) return
      media.kind = "video"
      media.videoUrl = el.dataset.src
      media.motion = ""
      scheduleSave()
      paintMain()
      toast("Clipe do Pexels aplicado")
    } else if (action === "video-toggle") togglePlayback(false)
    else if (action === "video-all") togglePlayback(true)
    else if (action === "news-animated") {
      state.modalTemplate = state.modalTemplate || "editorial-impacto"
      state.newsStart = true
      createFrom(state.modalTemplate, document.getElementById("modal-name").value || "Notícia animada")
    } else if (action === "export-video-slide") {
      document.getElementById("export-menu").hidden = true
      recordAnimated([state.slideIndex]).catch(() => { hideJob(); toast("Falha ao gerar o vídeo do slide") })
    } else if (action === "export-png") {
      document.getElementById("export-menu").hidden = true
      exportPng().catch(() => toast("Falha ao gerar o PNG"))
    } else if (action === "export-zip") {
      document.getElementById("export-menu").hidden = true
      exportZip().catch(() => { hideJob(); toast("Falha ao gerar o ZIP") })
    } else if (action === "export-video") {
      document.getElementById("export-menu").hidden = true
      const item = project()
      recordAnimated(item.slides.map((_, index) => index)).catch(() => { hideJob(); toast("Falha ao gerar o vídeo") })
    } else if (action === "export-json") {
      document.getElementById("export-menu").hidden = true
      exportJson()
    } else if (action === "import-json") document.getElementById("import-file").click()
    else if (action === "close-preview") closePreview()
    else if (action === "preview-toggle") state.previewPlaying = !state.previewPlaying
    else if (action === "preview-prev") {
      state.previewPlaying = false
      const total = state.previewProject.slides.length
      state.previewIndex = (state.previewIndex - 1 + total) % total
    } else if (action === "preview-next") {
      state.previewPlaying = false
      state.previewIndex = (state.previewIndex + 1) % state.previewProject.slides.length
    } else if (action === "save-key") saveClaudeKey()
    else if (action === "clear-key") {
      state.keys = { provider: "anthropic", key: "", model: "claude-sonnet-4-20250514", modelCustom: "", connected: false }
      localStorage.removeItem(KEYS)
      syncClaudeForm()
      toast("Chave apagada deste navegador")
    } else if (action === "claude-tab") showClaudeTab(el.dataset.tab)
    else if (action === "claude-test") testClaudeConnection()
    else if (action === "claude-copy") copyClaudePrompt()
    else if (action === "claude-mount") mountClaudeResponse()
  }

  function switchTemplate(id) {
    const item = project()
    const template = M.templateById(id)
    item.templateId = id
    if (template.ownSequence) {
      item.slides = template.sample.map((copy, index) => makeSlide(template, copy, index))
      item.prompt = template.prompt
      if (template.sampleBrand) {
        item.brand.name = template.sampleBrand.name
        item.brand.handle = template.sampleBrand.handle
        item.brand.tag = template.sampleBrand.tag
      }
      state.slideIndex = 0
    }
    item.slides.forEach((slide, index) => {
      if (template.ownSequence) {
        slide.layoutId = ""
        const sample = template.sample[index]
        if (sample && sample.animationStyle) slide.animationStyle = sample.animationStyle
        if (sample && sample.role) slide.role = sample.role
      }
      const pack = template.styles[slide.role] || template.styles.cover
      const head = slide.headlineStyle.customColor ? slide.headlineStyle.color : ""
      const body = slide.bodyStyle.customColor ? slide.bodyStyle.color : ""
      slide.headlineStyle = M.textStyle(pack.headline)
      slide.bodyStyle = M.textStyle(pack.body)
      slide.layout = JSON.parse(JSON.stringify(template.layout || { gradient: 1 }))
      if (!slide.chrome) slide.chrome = {}
      if (!slide.mediaB) slide.mediaB = M.defaultMedia()
      if (head) {
        slide.headlineStyle.color = head
        slide.headlineStyle.customColor = true
      }
      if (body) {
        slide.bodyStyle.color = body
        slide.bodyStyle.customColor = true
      }
    })
    if (template.noSwipe) item.brand.showSwipe = false
    scheduleSave()
    syncForm()
    paintMain()
    startMotion()
  }

  async function warmFonts() {
    const loads = M.FONTS.map((font) => document.fonts.load('700 64px "' + font.id + '"').catch(() => null))
    await Promise.race([Promise.all(loads), sleep(2200)])
  }

  function claudeSettings() {
    const select = document.getElementById("claude-model")
    const custom = document.getElementById("claude-model-custom")
    const chosen = select ? select.value : state.keys.model
    const model = chosen === "custom" ? ((custom && custom.value.trim()) || state.keys.modelCustom || state.keys.model) : chosen
    const keyInput = document.getElementById("llm-key")
    return {
      provider: "anthropic",
      key: keyInput ? keyInput.value.trim() : state.keys.key || "",
      model: model || "claude-sonnet-4-20250514",
      modelCustom: custom ? custom.value.trim() : state.keys.modelCustom || "",
    }
  }

  function setClaudeStatus(on, text) {
    const el = document.getElementById("claude-status")
    if (!el) return
    el.textContent = text
    el.classList.toggle("is-on", Boolean(on))
    el.classList.toggle("is-wait", !on && text !== "Claude desconectado")
  }

  function syncClaudeForm() {
    const known = ["claude-sonnet-4-20250514", "claude-3-7-sonnet-20250219", "claude-3-5-haiku-20241022"]
    const model = state.keys.model || "claude-sonnet-4-20250514"
    const select = document.getElementById("claude-model")
    const custom = document.getElementById("claude-model-custom")
    const wrap = document.getElementById("claude-custom-wrap")
    if (select) {
      if (known.indexOf(model) >= 0) select.value = model
      else {
        select.value = "custom"
        if (custom) custom.value = state.keys.modelCustom || model
      }
    }
    if (wrap && select) wrap.hidden = select.value !== "custom"
    const key = document.getElementById("llm-key")
    if (key && document.activeElement !== key) key.value = state.keys.key || ""
    if (state.keys.connected && state.keys.key) setClaudeStatus(true, "Claude conectado")
    else if (state.keys.key) setClaudeStatus(false, "Chave salva neste navegador")
    else setClaudeStatus(false, "Claude desconectado")
  }

  function saveClaudeKey() {
    const settings = claudeSettings()
    state.keys = {
      provider: "anthropic",
      key: settings.key,
      model: settings.model,
      modelCustom: settings.modelCustom,
      connected: Boolean(state.keys.connected && settings.key && settings.key === state.keys.key),
    }
    localStorage.setItem(KEYS, JSON.stringify(state.keys))
    syncClaudeForm()
    toast("Chave salva só neste navegador")
  }

  function showClaudeTab(tab) {
    const api = document.getElementById("claude-api")
    const chat = document.getElementById("claude-chat")
    if (api) api.hidden = tab !== "api"
    if (chat) chat.hidden = tab !== "chat"
    document.getElementById("claude-tab-api").classList.toggle("on", tab === "api")
    document.getElementById("claude-tab-chat").classList.toggle("on", tab === "chat")
  }

  async function testClaudeConnection() {
    const settings = claudeSettings()
    setClaudeStatus(false, "Testando a chave...")
    try {
      await M.testClaude(settings)
      state.keys = Object.assign({}, settings, { provider: "anthropic", connected: true })
      localStorage.setItem(KEYS, JSON.stringify(state.keys))
      setClaudeStatus(true, "Claude conectado")
      toast("Conexão com o Claude confirmada")
    } catch (error) {
      state.keys.connected = false
      setClaudeStatus(false, "Claude sem resposta")
      toast((error && error.message) || "Não consegui testar a chave.")
    }
  }

  function copyClaudePrompt() {
    const item = project()
    if (!item) {
      toast("Abra um carrossel antes de copiar o prompt")
      return
    }
    const text = M.buildClaudePrompt(item)
    const box = document.getElementById("claude-prompt")
    box.hidden = false
    box.value = text
    box.focus()
    box.select()
    let copied = false
    try { copied = document.execCommand("copy") } catch (error) {}
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        toast("Prompt copiado. Cole no Claude e traga só o JSON.")
      }).catch(function () {
        toast(copied ? "Prompt copiado." : "Selecionei o prompt. Copie com Ctrl+C ou Cmd+C.")
      })
    } else {
      toast(copied ? "Prompt copiado." : "Selecionei o prompt. Copie com Ctrl+C ou Cmd+C.")
    }
  }

  function mountClaudeResponse() {
    const item = project()
    if (!item) {
      toast("Abra um carrossel antes de montar a resposta")
      return
    }
    try {
      const parsed = M.parseClaudeResponse(document.getElementById("claude-paste").value)
      applyGenerated(item, parsed)
      state.slideIndex = 0
      save()
      ensureThumbs(true)
      syncForm()
      paintMain()
      toast("Carrossel montado com a resposta do Claude")
    } catch (error) {
      toast((error && error.message) || "Não reconheci o JSON do Claude.")
    }
  }

  function applyShell(mode) {
    const next = mode === "dark" ? "dark" : "light"
    document.documentElement.dataset.shell = next
    try { localStorage.setItem("ultra.maquina.shell", next) } catch (error) {}
    const button = document.getElementById("shell-toggle")
    if (button) {
      button.textContent = next === "dark" ? "Claro" : "Escuro"
      button.setAttribute("aria-pressed", next === "light" ? "true" : "false")
    }
    const theme = document.querySelector('meta[name="theme-color"]')
    if (theme) theme.setAttribute("content", next === "dark" ? "#0C0908" : "#FFFFFF")
  }

  function boot() {
    let shell = "light"
    try {
      const stored = localStorage.getItem("ultra.maquina.shell")
      const chosen = localStorage.getItem("ultra.maquina.shell.white")
      if (chosen === "1" && (stored === "light" || stored === "dark")) shell = stored
      else localStorage.setItem("ultra.maquina.shell.white", "1")
    } catch (error) {}
    applyShell(shell)
    load()
    if (!state.keys.model) state.keys.model = "claude-sonnet-4-20250514"
    state.keys.provider = "anthropic"
    syncClaudeForm()
    const modelSelect = document.getElementById("claude-model")
    if (modelSelect) {
      modelSelect.addEventListener("change", () => {
        const wrap = document.getElementById("claude-custom-wrap")
        if (wrap) wrap.hidden = modelSelect.value !== "custom"
      })
    }
    const pexels = document.getElementById("pexels-key")
    if (pexels) {
      try { pexels.value = localStorage.getItem("ultra.maquina.pexels") || "" } catch (error) {}
    }
    const query = document.getElementById("video-query")
    if (query) {
      query.addEventListener("input", () => {
        const media = targetMedia()
        if (!media) return
        media.videoQuery = query.value
        scheduleSave()
      })
    }
    document.body.addEventListener("click", onClick)
    document.body.addEventListener("input", onField)
    document.body.addEventListener("change", (event) => {
      const el = event.target
      if (el.id === "editor-template") switchTemplate(el.value)
      if (el.id === "video-file" && el.files[0]) {
        const media = targetMedia()
        if (media) {
          media.kind = "video"
          media.videoUrl = URL.createObjectURL(el.files[0])
          media.motion = ""
          scheduleSave()
          syncForm()
          paintMain()
          toast("Vídeo anexado a este slide")
        }
        el.value = ""
      }
      if (el.id === "photo-file" && el.files[0]) {
        const reader = new FileReader()
        reader.onload = () => {
          const media = targetMedia()
          if (!media) return
          media.src = reader.result
          media.kind = media.kind === "video" || media.kind === "motion" ? media.kind : "photo"
          state.selection = state.mediaSide === "b" ? "photo-right" : "media"
          scheduleSave()
          syncForm()
          paintMain()
        }
        reader.readAsDataURL(el.files[0])
        el.value = ""
      }
      if (el.id === "audio-file" && el.files[0]) {
        const reader = new FileReader()
        reader.onload = () => {
          project().video.audio = reader.result
          project().video.audioName = el.files[0].name
          document.getElementById("audio-name").textContent = el.files[0].name
          scheduleSave()
        }
        reader.readAsDataURL(el.files[0])
      }
      if (el.id === "split-file" && el.files[0]) {
        const side = state.splitSide === "right" ? "mediaB" : "media"
        const reader = new FileReader()
        reader.onload = () => {
          const slide = currentSlide()
          if (!slide[side]) slide[side] = M.defaultMedia()
          slide[side].src = reader.result
          state.mediaSide = side === "mediaB" ? "b" : "a"
          scheduleSave()
          paintMain()
        }
        reader.readAsDataURL(el.files[0])
        el.value = ""
      }
      if (el.id === "import-file" && el.files[0]) {
        importJson(el.files[0])
        el.value = ""
      }
      if (el.dataset && (el.dataset.bind || el.dataset.itemIndex != null)) onField(event)
      if (el.id === "slide-layout" || el.id === "cta-tone" || el.id === "slide-source" || el.id === "slide-metric" || el.id === "anim-style") onField(event)
    })
    document.getElementById("project-search").addEventListener("input", (event) => {
      state.query = event.target.value
      renderLists()
    })
    document.getElementById("modal-search").addEventListener("input", (event) => {
      state.modalQuery = event.target.value
      renderModalGrid()
    })
    bindStage()
    ;["pos-x", "pos-y", "pos-w", "pos-pad", "pos-radius", "pos-size", "pos-fade", "pos-split-h", "pos-split-x", "pos-visible", "pos-verified", "pos-divider", "pos-pill", "chrome-left", "chrome-center", "chrome-right", "chrome-eyebrow", "chrome-pill", "chrome-category", "chrome-card-color", "chrome-base-color"].forEach((id) => {
      const el = document.getElementById(id)
      if (!el) return
      el.addEventListener("input", () => applyPosition(el))
      el.addEventListener("change", () => applyPosition(el))
    })
    document.getElementById("pos-element").addEventListener("change", (event) => {
      state.selection = event.target.value
      document.getElementById("acc-pos").classList.add("open")
      syncPosition()
      placeFrame()
    })
    document.getElementById("stage-canvas").addEventListener("dblclick", () => beginInline())
    document.getElementById("inline-edit").addEventListener("blur", () => {
      const box = document.getElementById("inline-edit")
      const slide = currentSlide()
      if (slide && state.selection === "headline") slide.headline = box.value
      if (slide && state.selection === "body") slide.body = box.value
      box.hidden = true
      scheduleSave()
      syncForm()
      paintMain()
    })
    document.getElementById("text-headline").addEventListener("focus", () => selectText("headline"))
    document.getElementById("text-body").addEventListener("focus", () => selectText("body"))
    window.addEventListener("hashchange", readRoute)
    window.addEventListener("resize", () => { if (state.route === "editor") applyZoom() })
    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeModal()
        closePreview()
        document.getElementById("export-menu").hidden = true
      }
    })
    warmFonts().then(readRoute)
  }

  document.addEventListener("DOMContentLoaded", boot)
})(window)
