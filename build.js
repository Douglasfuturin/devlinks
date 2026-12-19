const fs = require("fs")
const path = require("path")

const ROOT = __dirname
const PROFILES_DIR = path.join(ROOT, "profiles")
const TEMPLATE_PATH = path.join(ROOT, "template.html")
const MANIFEST_PATH = path.join(ROOT, "generated-profiles.json")
const RESERVED = new Set([
  "assets",
  "profiles",
  "perfis",
  "scripts",
  "node_modules",
])

function ion(inner) {
  return `<svg viewBox="0 0 512 512" aria-hidden="true" focusable="false">${inner}</svg>`
}

const ION = {
  "logo-github": ion(
    '<path fill="currentColor" d="M256 32C132.3 32 32 134.9 32 261.7c0 101.5 64.2 187.5 153.2 217.9a17.56 17.56 0 003.8.4c8.3 0 11.5-6.1 11.5-11.4 0-5.5-.2-19.9-.3-39.1a102.4 102.4 0 01-22.6 2.7c-43.1 0-52.9-33.5-52.9-33.5-10.2-26.5-24.9-33.6-24.9-33.6-19.5-13.7-.1-14.1 1.4-14.1h.1c22.5 2 34.3 23.8 34.3 23.8 11.2 19.6 26.2 25.1 39.6 25.1a63 63 0 0025.6-6c2-14.8 7.8-24.9 14.2-30.7-49.7-5.8-102-25.5-102-113.5 0-25.1 8.7-45.6 23-61.6-2.3-5.8-10-29.2 2.2-60.8a18.64 18.64 0 015-.5c8.1 0 26.4 3.1 56.6 24.1a208.21 208.21 0 01112.2 0c30.2-21 48.5-24.1 56.6-24.1a18.64 18.64 0 015 .5c12.2 31.6 4.5 55 2.2 60.8 14.3 16.1 23 36.6 23 61.6 0 88.2-52.4 107.6-102.3 113.3 8 7.1 15.2 21.1 15.2 42.5 0 30.7-.3 55.5-.3 63 0 5.4 3.1 11.5 11.4 11.5a19.35 19.35 0 004-.4C415.9 449.2 480 363.1 480 261.7 480 134.9 379.7 32 256 32z"/>'
  ),
  "logo-instagram": ion(
    '<path fill="currentColor" d="M349.33 69.33a93.62 93.62 0 0193.34 93.34v186.66a93.62 93.62 0 01-93.34 93.34H162.67a93.62 93.62 0 01-93.34-93.34V162.67a93.62 93.62 0 0193.34-93.34h186.66m0-37.33H162.67C90.8 32 32 90.8 32 162.67v186.66C32 421.2 90.8 480 162.67 480h186.66C421.2 480 480 421.2 480 349.33V162.67C480 90.8 421.2 32 349.33 32z"/><path fill="currentColor" d="M377.33 162.67a28 28 0 1128-28 27.94 27.94 0 01-28 28zM256 181.33A74.67 74.67 0 11181.33 256 74.75 74.75 0 01256 181.33m0-37.33a112 112 0 10112 112 112 112 0 00-112-112z"/>'
  ),
  "logo-linkedin": ion(
    '<path fill="currentColor" d="M444.17 32H70.28C49.85 32 32 46.7 32 66.89v374.72C32 461.91 49.85 480 70.28 480h373.78c20.54 0 35.94-18.21 35.94-38.39V66.89C480.12 46.7 464.6 32 444.17 32zm-273.3 373.43h-64.18V205.88h64.18zM141 175.54h-.46c-20.54 0-33.84-15.29-33.84-34.43 0-19.49 13.65-34.42 34.65-34.42s33.85 14.82 34.31 34.42c-.01 19.14-13.31 34.43-34.66 34.43zm264.43 229.89h-64.18V296.32c0-26.14-9.34-44-32.56-44-17.74 0-28.24 12-32.91 23.69-1.75 4.2-2.22 9.92-2.22 15.76v113.66h-64.18V205.88h64.18v27.77c9.34-13.3 23.93-32.44 57.88-32.44 42.13 0 74 27.77 74 87.64z"/>'
  ),
  "logo-youtube": ion(
    '<path fill="currentColor" d="M508.64 148.79c0-45-33.1-81.2-74-81.2C379.24 65 322.74 64 265 64h-18c-57.6 0-114.2 1-169.6 3.6C36.6 67.6 3.5 104 3.5 149 1 184.59-.06 220.19 0 255.79q-.15 53.4 3.4 106.9c0 45 33.1 81.5 73.9 81.5 58.2 2.7 117.9 3.9 178.6 3.8q91.2.3 178.6-3.8c40.9 0 74-36.5 74-81.5 2.4-35.7 3.5-71.3 3.4-107q.34-53.4-3.26-106.9zM207 353.89v-196.5l145 98.2z"/>'
  ),
  "logo-tiktok": ion(
    '<path fill="currentColor" d="M412.19 118.66a109.27 109.27 0 01-9.45-5.5 132.87 132.87 0 01-24.27-20.62c-18.1-20.71-24.86-41.72-27.35-56.43h.1C349.14 23.9 350 16 350.13 16h-82.44v318.78c0 4.28 0 8.51-.18 12.69 0 .52-.05 1-.08 1.56 0 .23 0 .47-.05.71v.18a70 70 0 01-35.22 55.56 68.8 68.8 0 01-34.11 9c-38.41 0-69.54-31.32-69.54-70s31.13-70 69.54-70a68.9 68.9 0 0121.41 3.39l.1-83.94a153.14 153.14 0 00-118 34.52 161.79 161.79 0 00-35.3 43.53c-3.48 6-16.61 30.11-18.2 69.24-1 22.21 5.67 45.22 8.85 54.73v.2c2 5.6 9.75 24.71 22.38 40.82A167.53 167.53 0 00115 470.66v-.2l.2.2c39.91 27.12 84.16 25.34 84.16 25.34 7.66-.31 33.32 0 62.46-13.81 32.32-15.31 50.72-38.12 50.72-38.12a158.46 158.46 0 0027.64-45.93c7.46-19.61 9.95-43.13 9.95-52.53V176.49c1 .6 14.32 9.41 14.32 9.41s19.19 12.3 49.13 20.31c21.48 5.7 50.42 6.9 50.42 6.9v-81.84c-10.14 1.1-30.73-2.1-51.81-12.61z"/>'
  ),
  "logo-whatsapp": ion(
    '<path fill="currentColor" fill-rule="evenodd" d="M414.73 97.1A222.14 222.14 0 00256.94 32C134 32 33.92 131.58 33.87 254a220.61 220.61 0 0029.78 111L32 480l118.25-30.87a223.63 223.63 0 00106.6 27h.09c122.93 0 223-99.59 223.06-222A220.18 220.18 0 00414.73 97.1zM256.94 438.66h-.08a185.75 185.75 0 01-94.36-25.72l-6.77-4-70.17 18.32 18.73-68.09-4.41-7A183.46 183.46 0 0171.53 254c0-101.73 83.21-184.5 185.48-184.5a185 185 0 01185.33 184.64c-.04 101.74-83.21 184.52-185.4 184.52zm101.69-138.19c-5.57-2.78-33-16.2-38.08-18.05s-8.83-2.78-12.54 2.78-14.4 18-17.65 21.75-6.5 4.16-12.07 1.38-23.54-8.63-44.83-27.53c-16.57-14.71-27.75-32.87-31-38.42s-.35-8.56 2.44-11.32c2.51-2.49 5.57-6.48 8.36-9.72s3.72-5.56 5.57-9.26.93-6.94-.46-9.71-12.54-30.08-17.18-41.19c-4.53-10.82-9.12-9.35-12.54-9.52-3.25-.16-7-.2-10.69-.2a20.53 20.53 0 00-14.86 6.94c-5.11 5.56-19.51 19-19.51 46.28s20 53.68 22.76 57.38 39.3 59.73 95.21 83.76a323.11 323.11 0 0031.78 11.68c13.35 4.22 25.5 3.63 35.1 2.2 10.71-1.59 33-13.42 37.63-26.38s4.64-24.06 3.25-26.37-5.11-3.71-10.69-6.48z"/>'
  ),
}

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"))
}

function siteBase(url) {
  const trimmed = String(url || "")
    .trim()
    .replace(/\/+$/, "")
  if (!/^https?:\/\/[^\s]+$/.test(trimmed)) {
    throw new Error(
      "site.json: siteUrl precisa ser uma URL http(s) absoluta, sem barra no final."
    )
  }
  return trimmed
}

function safeCssValue(value, label) {
  const text = String(value).trim()
  if (!/^[#(),.%\s\w+/-]+$/.test(text)) {
    throw new Error(`${label}: cor inválida (${text})`)
  }
  return text
}

function isHttp(url) {
  try {
    const parsed = new URL(url)
    return parsed.protocol === "http:" || parsed.protocol === "https:"
  } catch (error) {
    return false
  }
}

function isSitePath(url) {
  return (
    /^\.\/[a-z0-9][a-z0-9./_-]*\/?$/i.test(url) &&
    !url.includes("..") &&
    !url.includes("//")
  )
}

function applyUtm(url, profileId, utm) {
  if (
    !url ||
    url.startsWith("#") ||
    url.startsWith("mailto:") ||
    url.startsWith("tel:") ||
    isSitePath(url)
  ) {
    return url
  }
  let parsed
  try {
    parsed = new URL(url)
  } catch (error) {
    return url
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return url
  const source = (utm && utm.source) || "instagram"
  const medium = (utm && utm.medium) || "bio"
  if (!parsed.searchParams.has("utm_source")) {
    parsed.searchParams.set("utm_source", source)
  }
  if (!parsed.searchParams.has("utm_medium")) {
    parsed.searchParams.set("utm_medium", medium)
  }
  if (!parsed.searchParams.has("utm_campaign")) {
    parsed.searchParams.set("utm_campaign", profileId)
  }
  return parsed.toString()
}

function outboundHref(link, profileId, utm) {
  const raw = String(link.url || "").trim()
  if (link.utm === false) return raw
  return applyUtm(raw, profileId, utm)
}

function assertSafeUrl(url, label) {
  const value = String(url || "").trim()
  if (!value) throw new Error(`${label}: url vazia`)
  if (value === "#") return
  if (/^#[a-z0-9-]+$/.test(value)) return
  // Página no mesmo perfil, como ./ultra-studio/. Sem protocolo e sem UTM.
  if (isSitePath(value)) return
  let parsed
  try {
    parsed = new URL(value)
  } catch (error) {
    throw new Error(`${label}: URL inválida (${value})`)
  }
  if (!["http:", "https:", "mailto:", "tel:"].includes(parsed.protocol)) {
    throw new Error(`${label}: protocolo não permitido (${parsed.protocol})`)
  }
}

function assertId(id, label) {
  if (!/^[a-z0-9-]+$/.test(id || "")) {
    throw new Error(`${label}: id "${id}" precisa ser minúsculo, com números e hífen.`)
  }
  if (RESERVED.has(id)) {
    throw new Error(`${label}: id "${id}" é reservado.`)
  }
}

function assertProfile(profile, filename) {
  assertId(profile.id, filename)
  if (profile.id !== filename) {
    throw new Error(`${filename}: o id "${profile.id}" precisa ser igual ao nome do arquivo.`)
  }
  if (!profile.profile || !profile.profile.name) {
    throw new Error(`${filename}: profile.name é obrigatório.`)
  }
  if (!profile.seo || !profile.seo.title || !profile.seo.description) {
    throw new Error(`${filename}: seo.title e seo.description são obrigatórios.`)
  }
  const seen = new Set()
  for (const section of profile.sections || []) {
    assertId(section.id, `${filename} seção`)
    if (!section.title) throw new Error(`${filename}: seção ${section.id} sem título.`)
    if (section.layout && !["list", "social", "banner"].includes(section.layout)) {
      throw new Error(`${filename}: layout "${section.layout}" inválido.`)
    }
    for (const link of section.links || []) {
      const label = `${filename}/${link.id || "?"}`
      assertId(link.id, label)
      if (seen.has(link.id)) throw new Error(`${label}: id de link repetido.`)
      seen.add(link.id)
      if (!link.title) throw new Error(`${label}: title é obrigatório.`)
      if (link.paused === true) {
        if (String(link.url || "").trim()) {
          throw new Error(`${label}: item pausado não pode ter url.`)
        }
      } else {
        assertSafeUrl(link.url, label)
      }
      if (typeof link.enabled !== "boolean") {
        throw new Error(`${label}: enabled precisa ser true ou false.`)
      }
    }
  }
}

function iconMarkup(icon, label) {
  if (!icon) return ""
  if (ION[icon]) {
    return `<span class="link-icon" aria-hidden="true">${ION[icon]}</span>`
  }
  if (/^[a-z0-9-]+$/.test(icon)) {
    throw new Error(
      `${label}: ícone "${icon}" desconhecido. Use um emoji ou: ${Object.keys(ION).join(", ")}`
    )
  }
  return `<span class="link-icon" aria-hidden="true">${esc(icon)}</span>`
}

function courseInner(link, features) {
  const desc = link.description
    ? `\n              <span class="link-desc">${esc(link.description)}</span>`
    : ""
  const ladder = link.includesPrevious
    ? `\n            <p class="link-ladder">${esc(link.includesPrevious)}</p>`
    : ""
  const list = features.length
    ? `\n            <ul class="feature-list">\n${features
        .map((item) => `              <li>${esc(item)}</li>`)
        .join("\n")}\n            </ul>`
    : ""
  const badge = link.badge ? `\n              <span class="badge">${esc(link.badge)}</span>` : ""
  return `<span class="course-top">
              ${iconMarkup(link.icon, link.id)}
              <span class="link-title">${esc(link.title)}</span>${badge}
            </span>${desc}${ladder}${list}`
}

function renderPausedLink(link, features) {
  const isCourse = features.length || link.includesPrevious
  const label = String(link.pausedLabel || "Novas turmas em breve").trim() || "Novas turmas em breve"
  const classes = []
  if (link.highlight) classes.push("highlight")
  if (isCourse) classes.push("course")
  classes.push("paused")
  const note = link.pausedNote
    ? `\n            <p class="paused-note">${esc(link.pausedNote)}</p>`
    : ""
  const inner = isCourse
    ? courseInner(link, features)
    : `${iconMarkup(link.icon, link.id)}
            <span class="link-copy">
              <span class="link-title">${esc(link.title)}</span>${
        link.description
          ? `\n              <span class="link-desc">${esc(link.description)}</span>`
          : ""
      }
            </span>${link.badge ? `\n            <span class="badge">${esc(link.badge)}</span>` : ""}`
  return `        <li>
          <article id="${esc(link.id)}" class="${classes.join(" ")}">
            ${inner}
            <p class="paused-state">${esc(label)}</p>${note}
          </article>
        </li>`
}

function renderListLink(link, profileId, utm) {
  const features = Array.isArray(link.features) ? link.features.filter(Boolean) : []
  if (link.paused === true) return renderPausedLink(link, features)
  const href = outboundHref(link, profileId, utm)
  const external = isHttp(href)
  const finalHref = href === "#" ? `#${link.id}` : href
  const classes = []
  if (link.highlight) classes.push("highlight")
  if (link.tone === "whatsapp") classes.push("whatsapp")
  const classAttr = classes.length ? ` class="${classes.join(" ")}"` : ""
  const blank = external ? ' target="_blank" rel="noopener noreferrer"' : ""
  const aria = link.ariaLabel ? ` aria-label="${esc(link.ariaLabel)}"` : ""
  const desc = link.description
    ? `\n              <span class="link-desc">${esc(link.description)}</span>`
    : ""
  const cta = link.cta ? `\n              <span class="link-cta">${esc(link.cta)}</span>` : ""
  const badge = link.badge ? `\n            <span class="badge">${esc(link.badge)}</span>` : ""
  const extra =
    external && !link.ariaLabel
      ? `\n            <span class="sr-only"> (abre em nova aba)</span>`
      : ""
  if (features.length || link.includesPrevious) classes.push("course")
  const courseClass = classes.length ? ` class="${classes.join(" ")}"` : ""
  if (features.length || link.includesPrevious) {
    const ladder = link.includesPrevious
      ? `\n            <p class="link-ladder">${esc(link.includesPrevious)}</p>`
      : ""
    const list = features.length
      ? `\n            <ul class="feature-list">\n${features
          .map((item) => `              <li>${esc(item)}</li>`)
          .join("\n")}\n            </ul>`
      : ""
    return `        <li>
          <a id="${esc(link.id)}" href="${esc(finalHref)}" data-link-id="${esc(link.id)}"${courseClass}${aria}${blank}>
            <span class="course-top">
              ${iconMarkup(link.icon, link.id)}
              <span class="link-title">${esc(link.title)}</span>${link.badge ? `\n              <span class="badge">${esc(link.badge)}</span>` : ""}
            </span>${desc}${ladder}${list}${extra}
          </a>
        </li>`
  }
  return `        <li>
          <a id="${esc(link.id)}" href="${esc(finalHref)}" data-link-id="${esc(link.id)}"${classAttr}${aria}${blank}>
            ${iconMarkup(link.icon, link.id)}
            <span class="link-copy">
              <span class="link-title">${esc(link.title)}</span>${desc}${cta}
            </span>${badge}${extra}
          </a>
        </li>`
}

const BANNER_TONES = ["red", "gold", "green", "ink"]

function renderBannerLink(link, profileId, utm, prefix) {
  const label = `${profileId}/${link.id}`
  if (link.paused === true) throw new Error(`${label}: banner não pode ficar pausado.`)
  if (!link.image) throw new Error(`${label}: banner precisa de image.`)
  const tone = link.tone || "red"
  if (!BANNER_TONES.includes(tone)) {
    throw new Error(`${label}: tone "${tone}" inválido. Use: ${BANNER_TONES.join(", ")}`)
  }
  const href = outboundHref(link, profileId, utm)
  const external = isHttp(href)
  const finalHref = href === "#" ? `#${link.id}` : href
  const blank = external ? ' target="_blank" rel="noopener noreferrer"' : ""
  const classes = ["banner", `tone-${tone}`]
  if (link.flip) classes.push("flip")
  if (link.featured) classes.push("featured")
  if (link.imageFit === "photo") classes.push("photo-art")
  if (href === "#") classes.push("soon")
  const word = link.bgWord ? `\n            <span class="banner-word" aria-hidden="true">${esc(link.bgWord)}</span>` : ""
  const eyebrow = link.eyebrow ? `\n              <span class="banner-eyebrow">${esc(link.eyebrow)}</span>` : ""
  const desc = link.description ? `\n              <span class="banner-desc">${esc(link.description)}</span>` : ""
  const cta = `\n              <span class="banner-cta">${esc(href === "#" ? "Em breve" : link.cta || "Acessar")}</span>`
  const badgeFrom = link.badgeFrom ? `<span class="sticker-from">de <s>${esc(link.badgeFrom)}</s></span> por ` : ""
  const badge = link.badge ? `\n            <span class="banner-sticker">${badgeFrom}${esc(link.badge)}</span>` : ""
  const extra = external ? `\n            <span class="sr-only"> (abre em nova aba)</span>` : ""
  const features = Array.isArray(link.features) ? link.features.filter(Boolean) : []
  if (features.length) classes.push("has-list")
  const list = features.length
    ? `\n            <ul class="banner-list">\n${features
        .map((item) => `              <li>${esc(item)}</li>`)
        .join("\n")}\n            </ul>`
    : ""
  return `        <li>
          <a id="${esc(link.id)}" href="${esc(finalHref)}" data-link-id="${esc(link.id)}" class="${classes.join(" ")}"${blank}>${word}
            <span class="banner-art"><img src="${esc(asset(prefix, link.image))}" alt="${esc(link.imageAlt || "")}" loading="lazy" decoding="async" /></span>
            <span class="banner-copy">${eyebrow}
              <span class="banner-title">${esc(link.title)}</span>${desc}${cta}
            </span>${list}${badge}${extra}
          </a>
        </li>`
}

function renderSocialLink(link, profileId, utm) {
  const href = outboundHref(link, profileId, utm)
  const external = isHttp(href)
  const finalHref = href === "#" ? `#${link.id}` : href
  const blank = external ? ' target="_blank" rel="me noopener noreferrer"' : ""
  const graphic = ION[link.icon]
    ? ION[link.icon]
    : iconMarkup(link.icon, link.id)
  return `        <a href="${esc(finalHref)}" data-link-id="${esc(link.id)}" aria-label="${esc(link.title)} (abre em nova aba)"${blank}>
          ${graphic}
        </a>`
}

function visibleLinks(section) {
  return (section.links || []).filter((link) => link.enabled)
}

function renderSections(profile, prefix = "") {
  const utm = profile.utm || {}
  const lists = []
  const socials = []
  for (const section of profile.sections || []) {
    const links = visibleLinks(section)
    if (!links.length) continue
    const layout = section.layout || "list"
    if (layout === "social") {
      socials.push(`      <section class="social-section" aria-labelledby="secao-${esc(section.id)}">
        <h2 id="secao-${esc(section.id)}" class="section-title">${esc(section.title)}</h2>
        <div id="social-links">
${links.map((link) => renderSocialLink(link, profile.id, utm)).join("\n")}
        </div>
      </section>`)
    } else if (layout === "banner") {
      lists.push(`      <section aria-labelledby="secao-${esc(section.id)}">
        <h2 id="secao-${esc(section.id)}" class="section-title">${esc(section.title)}</h2>
        <ul class="banners">
${links.map((link) => renderBannerLink(link, profile.id, utm, prefix)).join("\n")}
        </ul>
      </section>`)
    } else {
      lists.push(`      <section aria-labelledby="secao-${esc(section.id)}">
        <h2 id="secao-${esc(section.id)}" class="section-title">${esc(section.title)}</h2>
        <ul>
${links.map((link) => renderListLink(link, profile.id, utm)).join("\n")}
        </ul>
      </section>`)
    }
  }
  return {
    lists: lists.join("\n"),
    social: socials.join("\n"),
  }
}

function themeBlock(theme) {
  if (!theme) return ""
  const map = {
    textColor: "--text-color",
    strokeColor: "--stroke-color",
    surfaceColor: "--surface-color",
    surfaceColorHover: "--surface-color-hover",
    highlightColor: "--highlight-color",
    accent: "--accent",
    accentText: "--accent-text",
    mark: "--mark",
    pageBg: "--page-bg",
    bgUrl: "--bg-url",
    sectionColor: "--section-color",
    subtitleColor: "--subtitle-color",
    glassBlur: "--glass-blur",
    glassSaturate: "--glass-saturate",
    glassShine: "--glass-shine",
    cardRadius: "--card-radius",
  }
  const lines = (group, label) => {
    if (!group) return ""
    return Object.entries(map)
      .filter(([key]) => group[key])
      .map(([key, cssVar]) => `      ${cssVar}: ${safeCssValue(group[key], label + " " + key)};`)
      .join("\n")
  }
  const dark = lines(theme, "theme")
  const light = lines(theme.light, "theme.light")
  if (!dark && !light) return ""
  return `<style id="profile-theme">
    :root {
${dark}
    }
    .light {
${light}
    }
  </style>`
}

function sameAs(profile) {
  const urls = []
  for (const section of profile.sections || []) {
    if ((section.layout || "list") !== "social") continue
    for (const link of visibleLinks(section)) {
      if (isHttp(link.url)) urls.push(link.url.trim())
    }
  }
  return urls
}

function jsonLdScript(entity) {
  const json = JSON.stringify(entity).replace(/</g, "\\u003c")
  return `<script type="application/ld+json">${json}</script>`
}

function profileJsonLd(profile, canonical) {
  const kind = profile.profile.kind === "organization" ? "Organization" : "Person"
  const main = {
    "@type": kind,
    name: profile.profile.name,
    description: profile.profile.bio || profile.seo.description,
    url: canonical,
  }
  if (profile.profile.handle) main.alternateName = profile.profile.handle
  const social = sameAs(profile)
  if (social.length) main.sameAs = social
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    inLanguage: "pt-BR",
    name: profile.seo.title,
    description: profile.seo.description,
    url: canonical,
    mainEntity: main,
  }
}

function fill(template, map) {
  let html = template
  for (const [key, value] of Object.entries(map)) {
    html = html.split(`@@${key}@@`).join(value == null ? "" : String(value))
  }
  const leftover = html.match(/@@[A-Z0-9_]+@@/)
  if (leftover) throw new Error(`Token sem valor: ${leftover[0]}`)
  return html
}

function asset(prefix, file) {
  return `${prefix}${String(file).replace(/^\.?\//, "")}`
}

function analyticsHead(analytics) {
  if (!analytics || !analytics.enabled) return ""
  const parts = []
  if (analytics.vercel) {
    parts.push(`    <script>
      window.va =
        window.va ||
        function () {
          ;(window.vaq = window.vaq || []).push(arguments)
        }
    </script>
    <script defer src="/_vercel/insights/script.js"></script>`)
  }
  if (analytics.plausibleDomain) {
    parts.push(
      `    <script defer data-domain="${esc(analytics.plausibleDomain)}" src="https://plausible.io/js/script.js"></script>`
    )
  }
  return parts.join("\n")
}

function analyticsBoot(profileId, analytics) {
  const payload = {
    profile: profileId,
    analytics: {
      enabled: Boolean(analytics && analytics.enabled),
      vercel: Boolean(analytics && analytics.vercel),
      plausibleDomain: (analytics && analytics.plausibleDomain) || "",
    },
  }
  return `<script>window.DEVLINKS = ${JSON.stringify(payload).replace(/</g, "\\u003c")}</script>`
}

function pageMap(options) {
  const avatar = asset(options.prefix, options.avatar)
  const avatarLight = asset(options.prefix, options.avatarLight || options.avatar)
  return {
    TITLE: esc(options.title),
    DESCRIPTION: esc(options.description),
    AUTHOR: esc(options.author || options.name || ""),
    CANONICAL: esc(options.canonical),
    OG_TYPE: esc(options.ogType || "website"),
    OG_IMAGE: esc(options.ogImage),
    OG_IMAGE_ALT: esc(options.ogImageAlt),
    OG_IMAGE_TYPE: esc(options.ogImageType || "image/png"),
    OG_IMAGE_WIDTH: esc(options.ogImageWidth || "1200"),
    OG_IMAGE_HEIGHT: esc(options.ogImageHeight || "630"),
    SITE_NAME: esc(options.siteName),
    ASSET_PREFIX: options.prefix,
    AVATAR: esc(avatar),
    AVATAR_LIGHT: esc(avatarLight),
    AVATAR_ALT: esc(options.avatarAlt),
    AVATAR_CLASS:
      options.avatarFit === "logo"
        ? "logo"
        : options.avatarFit === "photo"
          ? "avatar photo"
          : options.avatarFit === "mark"
            ? "mark"
            : options.avatarFit === "seal"
              ? "seal"
            : "avatar",
    AVATAR_SIZE:
      options.avatarFit === "logo"
        ? 'width="320" height="246"'
        : options.avatarFit === "mark" || options.avatarFit === "seal"
          ? 'width="512" height="512"'
          : 'width="112" height="112"',
    FAVICON: esc(asset(options.prefix, options.favicon || "assets/favicon.svg")),
    FAVICON_TYPE: esc(options.faviconType || "image/svg+xml"),
    APPLE_ICON: options.appleTouchIcon
      ? `<link rel="apple-touch-icon" href="${esc(asset(options.prefix, options.appleTouchIcon))}" />`
      : "",
    THEME_COLOR: esc(options.themeColor || "#2a0246"),
    THEME_COLOR_LIGHT: esc(options.themeColorLight || "#d0d0d0"),
    NAME: esc(options.name),
    NAME_ATTR: options.hideTitle ? ' class="sr-only"' : "",
    HANDLE: options.handle
      ? options.handleHref
        ? `<p id="handle"><a href="${esc(options.handleHref)}">${esc(options.handle)}</a></p>`
        : `<p id="handle">${esc(options.handle)}</p>`
      : "",
    SUBTITLE: options.subtitle ? `<p id="subtitle">${esc(options.subtitle)}</p>` : "",
    BIO: options.bio ? `<p id="bio">${esc(options.bio)}</p>` : "",
    BRAND: options.brandLogo
      ? `<img class="brand-logo" src="${esc(asset(options.prefix, options.brandLogo))}" alt="${esc(
          options.brandLogoAlt || ""
        )}" width="160" height="124" />`
      : "",
    LINKS: options.links,
    SOCIAL: options.social,
    FOOTER: esc(options.footer),
    JSON_LD: options.jsonLd,
    THEME_STYLE: options.themeStyle || "",
    THEME_BOOT: options.themeSwitch === false ? "" : "    <script>\n      ;(function () {\n        try {\n          if (localStorage.getItem(\"devlinks-theme\") === \"light\") {\n            document.documentElement.classList.add(\"light\")\n          }\n        } catch (error) {}\n      })()\n    </script>",
    SWITCH: options.themeSwitch === false ? "" : "      <div\n        id=\"switch\"\n        role=\"switch\"\n        tabindex=\"0\"\n        aria-checked=\"false\"\n        aria-label=\"Ativar tema claro\"\n        onclick=\"toggleMode()\"\n        onkeydown=\"onSwitchKey(event)\"\n      >\n        <button type=\"button\" tabindex=\"-1\" aria-hidden=\"true\"></button>\n        <span></span>\n      </div>",
    ANALYTICS_HEAD: analyticsHead(options.analytics),
    ANALYTICS_BOOT: analyticsBoot(options.profileId, options.analytics),
  }
}

// seo.canonical (opcional): URL oficial do perfil quando ele mora em outro domínio,
// por exemplo a raiz da Vercel. Sem ela, vale siteUrl + /id/.
function profileCanonical(profile, base) {
  const custom = profile.seo && profile.seo.canonical
  if (!custom) return `${base}/${profile.id}/`
  if (!isHttp(custom)) throw new Error(`${profile.id}: seo.canonical precisa ser http(s).`)
  return custom.endsWith("/") ? custom : `${custom}/`
}

function requireOg(file) {
  const full = path.join(ROOT, file)
  if (!fs.existsSync(full)) {
    throw new Error(`Falta ${file}. Rode: python3 scripts/og-images.py`)
  }
}

function loadProfiles() {
  const files = fs
    .readdirSync(PROFILES_DIR)
    .filter((name) => name.endsWith(".json"))
    .sort()
  if (!files.length) throw new Error("Nenhum arquivo em profiles/.")
  const profiles = files.map((name) => {
    const profile = readJson(path.join(PROFILES_DIR, name))
    assertProfile(profile, name.replace(/\.json$/, ""))
    return profile
  })
  profiles.sort(
    (a, b) => (a.order ?? 100) - (b.order ?? 100) || a.id.localeCompare(b.id)
  )
  return profiles
}

function collectTodos(profiles) {
  const lines = []
  for (const profile of profiles) {
    for (const note of profile.todos || []) lines.push(`${profile.id}: ${note}`)
    for (const section of profile.sections || []) {
      for (const link of section.links || []) {
        if (link.todo) lines.push(`${profile.id}/${link.id}: ${link.todo}`)
      }
    }
  }
  return lines
}

function cleanRemoved(currentIds) {
  if (!fs.existsSync(MANIFEST_PATH)) return
  const previous = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"))
  for (const id of previous) {
    if (currentIds.includes(id) || RESERVED.has(id)) continue
    const dir = path.join(ROOT, id)
    const index = path.join(dir, "index.html")
    if (!fs.existsSync(index)) continue
    const html = fs.readFileSync(index, "utf8")
    if (!html.includes("Página gerada por build.js")) continue
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

function writeText(file, contents) {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, contents)
}

function build() {
  const site = readJson(path.join(ROOT, "site.json"))
  const base = siteBase(site.siteUrl)
  const template = fs.readFileSync(TEMPLATE_PATH, "utf8")
  const profiles = loadProfiles()
  const analytics = site.analytics || {}
  cleanRemoved(profiles.map((profile) => profile.id))

  requireOg("assets/og-home.png")
  const rootId = site.vercelRoot || ""
  if (rootId && !profiles.some((profile) => profile.id === rootId)) {
    throw new Error(`site.json: vercelRoot "${rootId}" não é um perfil.`)
  }
  if (rootId && RESERVED.has(rootId)) {
    throw new Error(`site.json: vercelRoot "${rootId}" é um nome reservado.`)
  }

  const directoryPrefix = rootId ? "../" : "./"
  const directoryCanonical = rootId ? `${base}/perfis/` : `${base}/`
  const homeSections = renderSections({
    id: "home",
    utm: {},
    sections: [
      {
        id: "perfis",
        title: site.home.sectionTitle,
        layout: "list",
        links: profiles.map((profile) => ({
          id: `perfil-${profile.id}`,
          title: profile.navTitle || profile.profile.name,
          description: profile.navDescription || profile.profile.bio || "",
          url: `${directoryPrefix}${profile.id}/`,
          icon: profile.navIcon || "",
          badge: "",
          highlight: false,
          enabled: true,
          utm: false,
        })),
      },
    ],
  })

  const directoryHtml = fill(
    template,
    pageMap({
      prefix: directoryPrefix,
      title: site.home.title,
      description: site.home.description,
      author: site.home.name,
      canonical: directoryCanonical,
      ogType: "website",
      ogImage: `${base}/assets/og-home.png`,
      ogImageAlt: site.home.ogImageAlt,
      siteName: site.home.name,
      avatar: site.home.avatar,
      avatarAlt: site.home.avatarAlt,
      name: site.home.name,
      handle: "",
      bio: site.home.bio,
      links: homeSections.lists,
      social: homeSections.social,
      footer: site.home.footer,
      profileId: "home",
      analytics,
      themeStyle: "",
      jsonLd: jsonLdScript({
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        inLanguage: "pt-BR",
        name: site.home.title,
        description: site.home.description,
        url: directoryCanonical,
        hasPart: profiles.map((profile) => ({
          "@type": "ProfilePage",
          name: profile.profile.name,
          url: profileCanonical(profile, base),
        })),
      }),
    })
  )
  writeText(
    path.join(ROOT, rootId ? "perfis/index.html" : "index.html"),
    directoryHtml
  )

  function profileOg(profile, ogBase) {
    const file = profile.seo && profile.seo.image
    if (!file) return `${ogBase}/assets/og-${profile.id}.png`
    if (isHttp(file)) return file
    return `${ogBase}/${String(file).replace(/^\.?\//, "")}`
  }

  function instagramHref(profile) {
    for (const section of profile.sections || []) {
      if ((section.layout || "list") !== "social") continue
      for (const link of visibleLinks(section)) {
        if (link.icon === "logo-instagram" && isHttp(link.url)) {
          return outboundHref(link, profile.id, profile.utm || {})
        }
      }
    }
    return ""
  }

  function profileDocument(profile, prefix) {
    const canonical = profileCanonical(profile, base)
    const ogBase = canonical.replace(/\/+$/, "").replace(new RegExp(`/${profile.id}$`), "")
    const sections = renderSections(profile, prefix)
    return fill(
      template,
      pageMap({
        prefix,
        title: profile.seo.title,
        description: profile.seo.description,
        author: profile.profile.name,
        canonical,
        ogType: profile.seo.type || "website",
        ogImage: profileOg(profile, ogBase),
        ogImageAlt: profile.seo.imageAlt || profile.seo.title,
        ogImageType: profile.seo.imageType,
        ogImageWidth: profile.seo.imageWidth,
        ogImageHeight: profile.seo.imageHeight,
        siteName: profile.seo.siteName || profile.profile.name,
        avatar: profile.profile.avatar,
        avatarLight: profile.profile.avatarLight,
        avatarAlt: profile.profile.avatarAlt || profile.profile.name,
        avatarFit: profile.profile.avatarFit,
        favicon: profile.profile.favicon,
        faviconType: profile.profile.faviconType,
        appleTouchIcon: profile.profile.appleTouchIcon,
        hideTitle: profile.profile.hideTitle,
        handleHref: instagramHref(profile),
        subtitle: profile.profile.subtitle,
        brandLogo: profile.profile.brandLogo,
        brandLogoAlt: profile.profile.brandLogoAlt,
        themeColor: profile.theme && profile.theme.themeColor,
        themeColorLight: profile.theme && profile.theme.light && profile.theme.light.themeColor,
        name: profile.profile.name,
        handle: profile.profile.handle,
        bio: profile.profile.bio,
        links: sections.lists,
        social: sections.social,
        footer: profile.profile.footer || profile.profile.name,
        profileId: profile.id,
        // profile.analytics (opcional) liga a medição só naquele perfil
        analytics: { ...analytics, ...(profile.analytics || {}) },
        themeStyle: themeBlock(profile.theme),
        themeSwitch: profile.profile.themeSwitch !== false,
        jsonLd: jsonLdScript(profileJsonLd(profile, canonical)),
      })
    )
  }

  for (const profile of profiles) {
    requireOg(`assets/og-${profile.id}.png`)
    writeText(path.join(ROOT, profile.id, "index.html"), profileDocument(profile, "../"))
    if (profile.id === rootId) {
      writeText(path.join(ROOT, "index.html"), profileDocument(profile, "./"))
    }
  }

  const urls = [
    ...(rootId ? [directoryCanonical] : [`${base}/`]),
    ...profiles.map((profile) => profileCanonical(profile, base)),
    `${base}/douglasdev/ultra-studio/`,
    `${base}/douglasdev/ultra-studio/maquina/`,
  ]
  writeText(
    path.join(ROOT, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((url) => `  <url><loc>${esc(url)}</loc></url>`)
      .join("\n")}\n</urlset>\n`
  )
  writeText(
    path.join(ROOT, "robots.txt"),
    `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`
  )
  writeText(MANIFEST_PATH, `${JSON.stringify(profiles.map((profile) => profile.id), null, 2)}\n`)

  assertBuilt(profiles)
  const todos = collectTodos(profiles)
  console.log(`Páginas geradas: / e ${profiles.map((profile) => "/" + profile.id + "/").join(" ")}`)
  if (todos.length) {
    console.log("Pendências (não aparecem na página):")
    for (const line of todos) console.log(`- ${line}`)
  }
}

const LIVE_CHECKOUTS = new Set(["CA990C2E4", "CC267EA60", "C285BBCFA"])

function assertOnlyLiveCheckouts(html, label) {
  const ids = [...html.matchAll(/lastlink\.com\/p\/([A-Za-z0-9]+)/gi)].map((match) => match[1])
  for (const id of ids) {
    if (!LIVE_CHECKOUTS.has(id)) {
      throw new Error(`${label}: checkout pausado ainda está na página`)
    }
  }
}

function assertRepoCheckouts() {
  const skip = new Set([".git", "node_modules"])
  const files = []
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (skip.has(entry.name)) continue
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) walk(full)
      else files.push(full)
    }
  }
  walk(ROOT)
  for (const file of files) {
    if (!/\.(html|js|json|css|md|xml|txt|svg)$/i.test(file)) continue
    const source = fs.readFileSync(file, "utf8")
    const ids = [...source.matchAll(/lastlink\.com\/p\/([A-Za-z0-9]+)/gi)].map((match) => match[1])
    for (const id of ids) {
      if (!LIVE_CHECKOUTS.has(id)) {
        throw new Error(`${path.relative(ROOT, file)}: checkout pausado ainda está no repositório`)
      }
    }
  }
}

function assertBuilt(profiles) {
  const home = fs.readFileSync(path.join(ROOT, "index.html"), "utf8")
  const directory = fs.readFileSync(path.join(ROOT, "perfis", "index.html"), "utf8")
  const douglas = fs.readFileSync(path.join(ROOT, "douglasdev", "index.html"), "utf8")
  const espanhol = fs.readFileSync(path.join(ROOT, "espanhol", "index.html"), "utf8")

  const expect = (html, text, message) => {
    if (!html.includes(text)) throw new Error(message)
  }
  const reject = (html, text, message) => {
    if (html.includes(text)) throw new Error(message)
  }

  expect(directory, 'href="../douglasdev/"', "Lista de perfis sem link para /douglasdev/")
  expect(directory, 'href="../espanhol/"', "Lista de perfis sem link para /espanhol/")
  expect(directory, "Escolha o perfil da bio do Instagram.", "Lista de perfis sem a chamada em pt-BR")
  expect(directory, 'href="../style.css"', "Lista de perfis sem CSS relativo")
  expect(home, 'href="./style.css"', "Raiz sem CSS no mesmo diretório")
  expect(home, 'src="./script.js"', "Raiz sem script no mesmo diretório")
  reject(home, 'href="../', "Raiz com caminho que quebra o GitHub Pages")
  expect(home, '<h1 class="sr-only">Marina Duarte</h1>', "Raiz da Vercel sem a Marina")
  expect(home, 'class="mark"', "Raiz sem a marca nova")
  expect(home, "assets/espanhol/marina-duarte-logo.webp", "Raiz sem o arquivo da marca")
  expect(espanhol, 'href="../style.css"', "Página /espanhol/ sem CSS relativo")
  expect(douglas, "utm_source=instagram", "UTM source ausente em /douglasdev/")
  expect(douglas, "utm_medium=bio", "UTM medium ausente em /douglasdev/")
  expect(douglas, "utm_campaign=douglasdev", "UTM campaign ausente em /douglasdev/")
  expect(
    douglas,
    "https://darkpagesai.vercel.app/?utm_source=instagram&amp;utm_medium=bio&amp;utm_campaign=douglasdev",
    "Dark Pages sem UTM"
  )
  expect(
    douglas,
    'id="ultra-studio" href="./ultra-studio/" data-link-id="ultra-studio" class="highlight"',
    "Ultra Studio sem card destacado na bio"
  )
  expect(
    douglas,
    "Kit completo de skills e presets de agência para criar carrosséis realistas no Claude Code e Codex.",
    "Descrição do Ultra Studio ausente"
  )
  if (douglas.indexOf('id="ultra-studio"') > douglas.indexOf('id="dark-pages"')) {
    throw new Error("Ultra Studio precisa ser o primeiro card de /douglasdev/")
  }
  if (/chuteir/i.test(douglas)) {
    throw new Error("Chuteiras não pode aparecer em /douglasdev/")
  }
  const douglasJson = fs.readFileSync(path.join(PROFILES_DIR, "douglasdev.json"), "utf8")
  if (/chuteir/i.test(douglasJson)) {
    throw new Error("profiles/douglasdev.json ainda cita chuteiras")
  }
  reject(douglas, "utm_campaign=douglasdev#", "UTM grudou num link interno")
  reject(douglas, "ultra-studio/?utm", "Link relativo do Ultra Studio não pode levar UTM")
  if (
    applyUtm("./ultra-studio/", "douglasdev", { source: "instagram", medium: "bio" }) !==
    "./ultra-studio/"
  ) {
    throw new Error("UTM entrou no caminho ./ultra-studio/")
  }
  assertSafeUrl("./ultra-studio/", "ultra-studio")
  for (const bad of ["../ultra-studio/", "//instagram.com", "javascript:alert(1)", "ultra-studio/"]) {
    let threw = false
    try {
      assertSafeUrl(bad, "teste")
    } catch (error) {
      threw = true
    }
    if (!threw) throw new Error(`URL insegura aceita: ${bad}`)
  }
  expect(douglas, "https://instagram.com/o.douglas.dev?utm_source=instagram", "Instagram sem UTM")
  expect(
    douglas,
    "https://github.com/Douglasfuturin?utm_source=instagram",
    "GitHub sem UTM"
  )
  reject(douglas, "Kit Sobrevivência", "Curso de espanhol vazou para /douglasdev/")
  expect(espanhol, "Kit Sobrevivência", "Kit ausente")
  expect(espanhol, "Flashcards A1–C1", "Flashcards ausente")
  expect(espanhol, "687 flashcards do A1 ao C1", "Entrega dos flashcards ausente")
  expect(espanhol, "Baralho pronto para o Anki", "Anki ausente")
  expect(espanhol, "PDF para celular, com 33 páginas", "PDF do kit ausente")
  expect(espanhol, "Tudo do plano anterior +", "Escada dos planos ausente")
  expect(espanhol, "Roteiros de Conversação, 22 páginas", "Roteiros ausentes")
  expect(espanhol, "Falsos amigos PT–ES, 9 páginas", "Falsos amigos ausentes")
  expect(espanhol, "Plano de Estudo de 30 Dias", "Plano de 30 dias ausente")
  expect(espanhol, "Guia Comece Aqui", "Guia Comece Aqui ausente")
  expect(espanhol, "Vocabulário de Trabalho", "Vocabulário de trabalho ausente")
  expect(espanhol, "Documentos e Burocracia", "Burocracia ausente")
  expect(espanhol, "Preparação para o DELE A1 a C1", "DELE ausente")
  expect(espanhol, "comandos prontos para conversar", "Bônus de IA ausente")
  reject(espanhol, "aula ao vivo", "Entrega inventada na página")
  reject(espanhol, "videoaula", "Entrega inventada na página")
  reject(espanhol, "área de membros", "Entrega inventada na página")
  expect(espanhol, "Fluência na Prática", "Fluência ausente")
  expect(espanhol, "Morar e Trabalhar na Espanha", "Morar e trabalhar ausente")
  expect(espanhol, "R$19,90", "Preço do kit ausente")
  reject(espanhol, "R$9,90", "Preço antigo do kit ainda está na página")
  expect(espanhol, "R$47", "Preço dos flashcards ausente")
  expect(espanhol, "R$97", "Preço de fluência ausente")
  expect(espanhol, "R$197", "Preço de morar e trabalhar ausente")
  expect(espanhol, "GRÁTIS", "Selo do material grátis ausente")
  expect(
    espanhol,
    'href="https://chat.whatsapp.com/DasExwyjLjNJAdKjoMYYUb"',
    "Grupo do WhatsApp ausente ou com UTM"
  )
  expect(espanhol, 'id="grupo-whatsapp"', "Botão do grupo ausente")
  expect(espanhol, 'class="whatsapp"', "Destaque do WhatsApp ausente")
  expect(espanhol, "Grupo de Networking de Imigrantes na Espanha", "Título do grupo ausente")
  expect(
    espanhol,
    "Dicas de espanhol e experiências do dia a dia. Gratuito!",
    "Linha do grupo ausente"
  )
  expect(espanhol, "Entrar no grupo grátis", "Chamada do grupo ausente")
  reject(espanhol, "Entrar no grupo gratuito do WhatsApp", "Texto antigo do grupo ainda está na página")
  expect(
    espanhol,
    'aria-label="Grupo de Networking de Imigrantes na Espanha. Dicas de espanhol e experiências do dia a dia. Gratuito! Entrar no grupo grátis no WhatsApp (abre em nova aba)"',
    "Texto acessível do grupo desatualizado"
  )
  expect(
    espanhol,
    '<a id="grupo-whatsapp" href="https://chat.whatsapp.com/DasExwyjLjNJAdKjoMYYUb" data-link-id="grupo-whatsapp" class="whatsapp" aria-label="Grupo de Networking de Imigrantes na Espanha. Dicas de espanhol e experiências do dia a dia. Gratuito! Entrar no grupo grátis no WhatsApp (abre em nova aba)" target="_blank" rel="noopener noreferrer">',
    "Grupo sem nova aba"
  )
  if (espanhol.indexOf('id="grupo-whatsapp"') > espanhol.indexOf('id="kit-sobrevivencia"')) {
    throw new Error("Grupo gratuito ficou depois dos cursos")
  }
  reject(espanhol, "material-gratis", "Placeholder do material grátis ainda está na página")
  reject(espanhol, "Douglas", "Nome de outra pessoa na página da Marina")
  reject(home, "Douglas", "Nome de outra pessoa na raiz da Marina")
  expect(
    espanhol,
    'href="https://lastlink.com/p/CA990C2E4/checkout-payment?utm_source=instagram&amp;utm_medium=bio&amp;utm_campaign=espanhol"',
    "Checkout do kit sem UTM da página"
  )
  expect(
    espanhol,
    'href="https://lastlink.com/p/CC267EA60/checkout-payment?utm_source=instagram&amp;utm_medium=bio&amp;utm_campaign=espanhol"',
    "Checkout dos flashcards sem UTM da página"
  )
  for (const checkout of ["CA990C2E4", "CC267EA60"]) {
    const href = `href="https://lastlink.com/p/${checkout}/checkout-payment?utm_source=instagram&amp;utm_medium=bio&amp;utm_campaign=espanhol"`
    expect(home, href, `Raiz sem o checkout ${checkout}`)
  }
  expect(espanhol, '<article id="fluencia-na-pratica" class="course paused">', "Fluência ainda é um link de compra")
  expect(espanhol, '<article id="morar-e-trabalhar" class="course paused">', "Morar ainda é um link de compra")
  expect(home, '<article id="fluencia-na-pratica" class="course paused">', "Raiz ainda vende Fluência")
  expect(home, '<article id="morar-e-trabalhar" class="course paused">', "Raiz ainda vende Morar")
  expect(espanhol, "Novas turmas em breve", "Aviso de turma pausada ausente")
  expect(espanhol, "Comece pelo Kit ou pelos Flashcards", "Nota dos cursos pausados ausente")
  reject(espanhol, 'id="fluencia-na-pratica" href=', "Fluência ainda tem href")
  reject(espanhol, 'id="morar-e-trabalhar" href=', "Morar ainda tem href")
  reject(home, 'id="fluencia-na-pratica" href=', "Raiz ainda liga Fluência")
  reject(home, 'id="morar-e-trabalhar" href=', "Raiz ainda liga Morar")
  assertOnlyLiveCheckouts(espanhol, "/espanhol/")
  assertOnlyLiveCheckouts(home, "/")
  assertOnlyLiveCheckouts(douglas, "/douglasdev/")
  assertOnlyLiveCheckouts(directory, "/perfis/")
  assertRepoCheckouts()
  expect(espanhol, 'class="highlight course"', "Destaque dos flashcards ausente")
  expect(espanhol, "--accent: #fdba01;", "Amarelo da marca ausente")
  expect(espanhol, "--mark: #dd1014;", "Vermelho da Espanha ausente")
  expect(espanhol, "--page-bg: #031228;", "Azul-marinho da marca ausente")
  expect(espanhol, "Espanhol do Brasileiro", "Nome da marca ausente")
  expect(espanhol, '<h1 class="sr-only">Marina Duarte</h1>', "Nome da Marina ausente")
  expect(espanhol, ">Professora de espanhol<", "Linha da professora ausente")
  reject(espanhol, 'id="bio"', "Bio repetida ainda está no topo")
  reject(espanhol, "brand-logo", "Logo antigo ainda está no topo")
  reject(espanhol, "logo-small.png", "Logo pequeno ainda está na página")
  reject(espanhol, "marina-duarte.jpg", "Foto redonda ainda está na página")
  expect(espanhol, 'class="mark"', "Marca nova sem a classe de destaque")
  expect(espanhol, "assets/espanhol/marina-duarte-logo.webp", "Arquivo da marca ausente")
  expect(
    espanhol,
    '<link rel="canonical" href="https://marina-duarte.vercel.app/" />',
    "Canonical do /espanhol/ fora da Vercel"
  )
  expect(
    espanhol,
    'content="https://marina-duarte.vercel.app/assets/espanhol/marina-duarte-logo.webp"',
    "Imagem OG do /espanhol/ fora da marca nova"
  )
  expect(espanhol, 'property="og:image:type" content="image/webp"', "OG sem tipo webp")
  expect(espanhol, 'rel="apple-touch-icon"', "Apple touch icon ausente")
  expect(espanhol, "Professor de Espanhol", "Bônus do tutor ausente")
  expect(espanhol, 'type="image/webp"', "Favicon da marca ausente")
  reject(espanhol, "Rumo à Espanha", "Nome antigo ainda está na página")
  reject(home, "Rumo à Espanha", "Nome antigo ainda está na home")
  reject(espanhol, "darkpagesai", "Dark Pages vazou para /espanhol/")
  expect(espanhol, ">@espanhol.do.brasileiro<", "Arroba do Instagram ausente")
  expect(
    espanhol,
    'href="https://www.instagram.com/espanhol.do.brasileiro/?utm_source=instagram&amp;utm_medium=bio&amp;utm_campaign=espanhol"',
    "Link do Instagram sem UTM da página"
  )
  reject(espanhol, "TODO", "Texto de TODO vazou para o HTML")
  reject(douglas, "TODO", "Texto de TODO vazou para o HTML")
  reject(home, "TODO", "Texto de TODO vazou para a home")
  reject(douglas, "maykbrito", "Link antigo do template ainda está na página")
  reject(douglas, "Rocketseat", "Crédito antigo ainda está na página")
  expect(douglas, 'lang="pt-BR"', "Idioma da página incorreto")
  expect(espanhol, 'property="og:locale" content="pt_BR"', "Open Graph sem pt_BR")

  const kept = applyUtm(
    "https://example.com/curso?utm_source=outro",
    "douglasdev",
    { source: "instagram", medium: "bio" }
  )
  if (!kept.includes("utm_source=outro") || !kept.includes("utm_campaign=douglasdev")) {
    throw new Error("UTM existente foi sobrescrito ou a campanha não entrou")
  }
  if (applyUtm("#curso", "douglasdev", {}) !== "#curso") {
    throw new Error("UTM entrou em link #")
  }
  if (applyUtm("mailto:a@b.com", "douglasdev", {}) !== "mailto:a@b.com") {
    throw new Error("UTM entrou em mailto")
  }
  const espanholCampaign = applyUtm("https://lastlink.example/checkout", "espanhol", {
    source: "instagram",
    medium: "bio",
  })
  if (
    espanholCampaign !==
    "https://lastlink.example/checkout?utm_source=instagram&utm_medium=bio&utm_campaign=espanhol"
  ) {
    throw new Error(`Campanha do espanhol incorreta: ${espanholCampaign}`)
  }
  const analyticsOn = analyticsHead({
    enabled: true,
    vercel: true,
    plausibleDomain: "links.exemplo.com",
  })
  if (!analyticsOn.includes("/_vercel/insights/script.js")) {
    throw new Error("snippet da Vercel ausente")
  }
  if (!analyticsOn.includes('data-domain="links.exemplo.com"')) {
    throw new Error("snippet do Plausible ausente")
  }
  if (analyticsHead({ enabled: false, vercel: true, plausibleDomain: "x" }) !== "") {
    throw new Error("analytics desligado ainda injeta script")
  }

  for (const profile of profiles) {
    if (!fs.existsSync(path.join(ROOT, profile.id, "index.html"))) {
      throw new Error(`Página de ${profile.id} não foi gerada`)
    }
  }

  const ultraIndex = path.join(ROOT, "douglasdev", "ultra-studio", "index.html")
  if (!fs.existsSync(ultraIndex)) {
    throw new Error("douglasdev/ultra-studio/index.html ausente. O build não pode apagar essa página.")
  }
  const ultraHtml = fs.readFileSync(ultraIndex, "utf8")
  reject(ultraHtml, "Página gerada por build.js", "build.js sobrescreveu a página do Ultra Studio")
  expect(ultraHtml, "OFFER_CONFIG", "Ultra Studio sem OFFER_CONFIG")
  expect(ultraHtml, "Condição de Lançamento", "Oferta sem condição de lançamento")
  expect(ultraHtml, "Feito para o seu nicho", "Vitrine de nichos ausente")
  if (ultraHtml.includes("\u2014")) {
    throw new Error("A página do Ultra Studio tem travessão")
  }
  const ultraAssets = [
    "dittu-cover.webp",
    "dittu-mosaic.webp",
    "vertice-cover.webp",
    "vertice-mosaic.webp",
    "mila-cover.webp",
    "mila-mosaic.webp",
  ]
  for (const asset of ultraAssets) {
    if (!fs.existsSync(path.join(ROOT, "douglasdev", "ultra-studio", "assets", asset))) {
      throw new Error(`Asset ausente: ${asset}`)
    }
    expect(ultraHtml, asset, `Página sem ${asset}`)
  }
  const sitemap = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8")
  expect(sitemap, "/douglasdev/ultra-studio/", "Sitemap sem a página do Ultra Studio")
  const maquinaIndex = path.join(ROOT, "douglasdev", "ultra-studio", "maquina", "index.html")
  if (!fs.existsSync(maquinaIndex)) {
    throw new Error("douglasdev/ultra-studio/maquina/index.html ausente. O build não pode apagar essa página.")
  }
  const maquinaHtml = fs.readFileSync(maquinaIndex, "utf8")
  reject(maquinaHtml, "Página gerada por build.js", "build.js sobrescreveu a Máquina de Carrosséis")
  expect(maquinaHtml, "ULTRA STUDIO", "Máquina sem a marca Ultra Studio")
  expect(maquinaHtml, "PRODUZIR", "Máquina sem o botão de produzir")
  for (const file of ["css/app.css", "js/app.js", "js/render.js", "js/engine.js", "js/templates.js", "js/zip.js"]) {
    if (!fs.existsSync(path.join(ROOT, "douglasdev", "ultra-studio", "maquina", file))) {
      throw new Error("Arquivo da Máquina ausente: " + file)
    }
  }
  expect(sitemap, "/douglasdev/ultra-studio/maquina/", "Sitemap sem a Máquina de Carrosséis")
}

build()
