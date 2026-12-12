/* Renderer Canvas 2D. O preview e o export usam o mesmo desenho. */
;(function (root) {
  const M = root.Maquina || (root.Maquina = {})
  const images = new Map()
  let scratch = null
  let noise = null

  M.loadImage = function loadImage(src) {
    if (!src) return Promise.resolve(null)
    if (images.has(src)) return images.get(src)
    const pending = new Promise((resolve) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = () => resolve(null)
      img.src = src
    })
    images.set(src, pending)
    return pending
  }

  function scratch2d(w, h) {
    if (!scratch) scratch = document.createElement("canvas")
    const width = Math.max(1, Math.ceil(w))
    const height = Math.max(1, Math.ceil(h))
    if (scratch.width !== width) scratch.width = width
    if (scratch.height !== height) scratch.height = height
    const ctx = scratch.getContext("2d")
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, width, height)
    ctx.filter = "none"
    ctx.globalAlpha = 1
    return ctx
  }

  function noiseTile() {
    if (noise) return noise
    noise = document.createElement("canvas")
    noise.width = 140
    noise.height = 140
    const ctx = noise.getContext("2d")
    const data = ctx.createImageData(140, 140)
    for (let i = 0; i < data.data.length; i += 4) {
      const v = (Math.random() * 255) | 0
      data.data[i] = v
      data.data[i + 1] = v
      data.data[i + 2] = v
      data.data[i + 3] = 255
    }
    ctx.putImageData(data, 0, 0)
    return noise
  }

  function roundRect(ctx, x, y, w, h, r) {
    const radius = Math.max(0, Math.min(r || 0, w / 2, h / 2))
    ctx.beginPath()
    ctx.moveTo(x + radius, y)
    ctx.arcTo(x + w, y, x + w, y + h, radius)
    ctx.arcTo(x + w, y + h, x, y + h, radius)
    ctx.arcTo(x, y + h, x, y, radius)
    ctx.arcTo(x, y, x + w, y, radius)
    ctx.closePath()
  }

  function rad(ctx, x, y, radius, color, alpha) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius)
    g.addColorStop(0, color)
    g.addColorStop(1, "rgba(0,0,0,0)")
    ctx.save()
    ctx.globalAlpha = alpha
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  function paintScene(ctx, scene, x, y, w, h, pal) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(x, y, w, h)
    ctx.clip()
    const bg = ctx.createLinearGradient(x, y, x + w, y + h)
    bg.addColorStop(0, pal.bg2 || pal.bg)
    bg.addColorStop(1, pal.bg)
    ctx.fillStyle = bg
    ctx.fillRect(x, y, w, h)

    if (scene === "glow") {
      rad(ctx, x + w * 0.78, y + h * 0.22, w * 0.62, pal.accent, 0.85)
      rad(ctx, x + w * 0.18, y + h * 0.8, w * 0.5, pal.accent2, 0.7)
      for (let i = 0; i < 8; i++) {
        ctx.beginPath()
        ctx.fillStyle = i % 2 ? pal.accent : "#f4fff8"
        ctx.globalAlpha = 0.22
        ctx.arc(x + w * 0.12 + i * w * 0.1, y + h * 0.58 + Math.sin(i * 1.3) * h * 0.1, w * 0.055, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    } else if (scene === "interior") {
      ctx.fillStyle = "#f3e2cf"
      ctx.fillRect(x, y, w, h)
      ctx.fillStyle = "rgba(255,244,220,.85)"
      ctx.fillRect(x + w * 0.08, y, w * 0.28, h)
      ctx.fillStyle = "#e7d2bc"
      roundRect(ctx, x + w * 0.06, y + h * 0.58, w * 0.88, h * 0.28, 28)
      ctx.fill()
      ctx.fillStyle = "#d7b89a"
      roundRect(ctx, x + w * 0.1, y + h * 0.5, w * 0.34, h * 0.16, 16)
      ctx.fill()
      ctx.fillStyle = "#c4623a"
      ctx.globalAlpha = 0.35
      ctx.fillRect(x + w * 0.62, y + h * 0.08, w * 0.1, h * 0.42)
      ctx.globalAlpha = 1
    } else if (scene === "pop") {
      ctx.fillStyle = pal.bg
      ctx.fillRect(x, y, w, h)
      ctx.save()
      ctx.translate(x + w * 0.35, y + h * 0.4)
      ctx.rotate(-0.18)
      ctx.fillStyle = pal.accent2
      ctx.fillRect(-w * 0.28, -h * 0.18, w * 0.56, h * 0.36)
      ctx.restore()
      ctx.fillStyle = pal.accent
      ctx.beginPath()
      ctx.arc(x + w * 0.72, y + h * 0.3, w * 0.18, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = pal.ink
      ctx.fillRect(x + w * 0.08, y + h * 0.62, w * 0.42, h * 0.1)
    } else if (scene === "cutout") {
      ctx.fillStyle = pal.card
      ctx.fillRect(x, y, w, h)
      ctx.fillStyle = pal.accent
      ctx.beginPath()
      ctx.arc(x + w * 0.5, y + h * 0.42, Math.min(w, h) * 0.28, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = pal.bg2
      roundRect(ctx, x + w * 0.18, y + h * 0.58, w * 0.64, h * 0.28, 40)
      ctx.fill()
    } else if (scene === "clinic") {
      ctx.fillStyle = "#f7fbfa"
      ctx.fillRect(x, y, w, h)
      ctx.fillStyle = "#f0d2c4"
      ctx.beginPath()
      ctx.ellipse(x + w * 0.52, y + h * 0.46, w * 0.28, h * 0.34, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = pal.accent
      ctx.lineWidth = Math.max(2, w * 0.012)
      ctx.beginPath()
      ctx.moveTo(x + w * 0.5, y + h * 0.18)
      ctx.lineTo(x + w * 0.5, y + h * 0.38)
      ctx.moveTo(x + w * 0.4, y + h * 0.28)
      ctx.lineTo(x + w * 0.6, y + h * 0.28)
      ctx.stroke()
    } else if (scene === "ivory") {
      ctx.fillStyle = "#fbf7f0"
      ctx.fillRect(x, y, w, h)
      ctx.strokeStyle = pal.accent
      ctx.lineWidth = Math.max(2, w * 0.015)
      ctx.beginPath()
      ctx.arc(x + w * 0.5, y + h * 0.48, Math.min(w, h) * 0.28, 0, Math.PI * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(x + w * 0.5, y + h * 0.48, Math.min(w, h) * 0.18, 0, Math.PI * 2)
      ctx.stroke()
    } else if (scene === "skyline") {
      const sky = ctx.createLinearGradient(x, y, x, y + h)
      sky.addColorStop(0, "#243044")
      sky.addColorStop(0.55, "#8C6232")
      sky.addColorStop(1, "#120E0A")
      ctx.fillStyle = sky
      ctx.fillRect(x, y, w, h)
      ctx.fillStyle = "#0C0C0C"
      const blocks = [0.08, 0.22, 0.38, 0.52, 0.66, 0.8]
      blocks.forEach((bx, i) => {
        const bh = h * (0.18 + (i % 3) * 0.1)
        ctx.fillRect(x + w * bx, y + h * 0.62 - bh, w * 0.12, bh + h * 0.4)
      })
      ctx.fillStyle = pal.accent
      ctx.fillRect(x, y + h * 0.62, w, Math.max(2, h * 0.008))
    } else if (scene === "sport") {
      ctx.fillStyle = "#101010"
      ctx.fillRect(x, y, w, h)
      ctx.fillStyle = pal.accent
      ctx.save()
      ctx.translate(x + w * 0.15, y)
      ctx.rotate(-0.35)
      ctx.fillRect(0, h * 0.2, w * 0.18, h * 1.1)
      ctx.restore()
      ctx.fillStyle = "#1c1c1c"
      roundRect(ctx, x + w * 0.28, y + h * 0.22, w * 0.5, h * 0.62, w * 0.08)
      ctx.fill()
    } else if (scene === "botanical") {
      ctx.fillStyle = "#e7f2e4"
      ctx.fillRect(x, y, w, h)
      ctx.fillStyle = "#b7d2b4"
      ctx.beginPath()
      ctx.ellipse(x + w * 0.3, y + h * 0.4, w * 0.32, h * 0.28, -0.4, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = "#f2d7c4"
      ctx.beginPath()
      ctx.arc(x + w * 0.62, y + h * 0.42, Math.min(w, h) * 0.2, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = pal.accent
      ctx.globalAlpha = 0.85
      ctx.beginPath()
      ctx.ellipse(x + w * 0.74, y + h * 0.7, w * 0.16, h * 0.08, 0.6, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 1
    } else if (scene === "fashion") {
      ctx.fillStyle = "#2a2725"
      ctx.fillRect(x, y, w, h)
      ctx.fillStyle = "#cbb39a"
      ctx.beginPath()
      ctx.ellipse(x + w * 0.5, y + h * 0.42, w * 0.28, h * 0.36, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = "#1a1918"
      ctx.fillRect(x, y + h * 0.72, w, h * 0.28)
      ctx.fillStyle = pal.accent
      ctx.fillRect(x + w * 0.2, y + h * 0.72, w * 0.6, Math.max(3, h * 0.01))
    } else if (scene === "schema") {
      ctx.fillStyle = pal.bg
      ctx.fillRect(x, y, w, h)
      ctx.strokeStyle = pal.accent
      ctx.globalAlpha = 0.8
      ctx.lineWidth = Math.max(1.5, w * 0.004)
      ctx.strokeRect(x + w * 0.12, y + h * 0.16, w * 0.76, h * 0.68)
      ctx.beginPath()
      ctx.arc(x + w * 0.5, y + h * 0.5, Math.min(w, h) * 0.18, 0, Math.PI * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(x + w * 0.5, y + h * 0.2)
      ctx.lineTo(x + w * 0.5, y + h * 0.8)
      ctx.moveTo(x + w * 0.2, y + h * 0.5)
      ctx.lineTo(x + w * 0.8, y + h * 0.5)
      ctx.stroke()
      ctx.globalAlpha = 1
    }
    ctx.restore()
  }

  function paintPhoto(env, area, rotation) {
    const media = env.slide.media || M.defaultMedia()
    const s = env.s
    const padTop = (media.padTop || 0) * s
    const padBottom = (media.padBottom || 0) * s
    const box = {
      x: area.x,
      y: area.y + padTop,
      w: Math.max(8, area.w),
      h: Math.max(8, area.h - padTop - padBottom),
    }
    const radius = (media.radius || 0) > 0 ? media.radius * s : area.radius || 0
    const ken = 1 + ((env.opts && env.opts.ken) || 0) * 0.08
    const scale = (media.scale || 1) * ken
    const local = scratch2d(box.w, box.h)
    const filter = [
      `blur(${Math.max(0, media.blur || 0)}px)`,
      `saturate(${media.saturation == null ? 1 : media.saturation})`,
      `brightness(${media.brightness == null ? 1 : media.brightness})`,
      `contrast(${media.contrast == null ? 1 : media.contrast})`,
    ].join(" ")
    local.filter = filter
    local.save()
    local.translate(box.w / 2 + (media.x || 0) * box.w, box.h / 2 + (media.y || 0) * box.h)
    local.scale(scale, scale)
    local.translate(-box.w / 2, -box.h / 2)
    if (env.img) {
      const iw = env.img.width
      const ih = env.img.height
      const cover = Math.max(box.w / iw, box.h / ih)
      const dw = iw * cover
      const dh = ih * cover
      local.drawImage(env.img, (box.w - dw) / 2, (box.h - dh) / 2, dw, dh)
    } else {
      paintScene(local, env.template.scene, 0, 0, box.w, box.h, env.pal)
    }
    local.restore()
    local.filter = "none"

    const ctx = env.ctx
    ctx.save()
    if (rotation) {
      const cx = box.x + box.w / 2
      const cy = box.y + box.h / 2
      ctx.translate(cx, cy)
      ctx.rotate(rotation)
      ctx.translate(-cx, -cy)
    }
    roundRect(ctx, box.x, box.y, box.w, box.h, radius)
    ctx.clip()
    ctx.globalAlpha = media.opacity == null ? 1 : media.opacity
    ctx.drawImage(scratch, box.x, box.y, box.w, box.h)
    ctx.restore()
    env.regions.push({ id: "media", x: area.x, y: area.y, w: area.w, h: area.h })
  }

  function paintOverlay(ctx, w, h, mode, opacity) {
    if (!mode || mode === "none" || !opacity) return
    ctx.save()
    if (mode === "bottom") {
      const g = ctx.createLinearGradient(0, h * 0.28, 0, h)
      g.addColorStop(0, "rgba(0,0,0,0)")
      g.addColorStop(0.55, "rgba(0,0,0," + opacity * 0.35 + ")")
      g.addColorStop(1, "rgba(0,0,0," + opacity + ")")
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
    } else if (mode === "light") {
      ctx.fillStyle = "rgba(255,250,244," + opacity + ")"
      ctx.fillRect(0, 0, w, h)
    } else if (mode === "full-dark") {
      ctx.fillStyle = "rgba(0,0,0," + opacity + ")"
      ctx.fillRect(0, 0, w, h)
    }
    ctx.restore()
  }

  function paintTexture(ctx, w, h, kind, s, color) {
    if (!kind || kind === "none") return
    const ink = color || "rgba(17,17,17,.4)"
    ctx.save()
    if (kind === "noise") {
      ctx.globalAlpha = 0.16
      const tile = noiseTile()
      const pattern = ctx.createPattern(tile, "repeat")
      ctx.fillStyle = pattern
      ctx.fillRect(0, 0, w, h)
    } else if (kind === "grid") {
      ctx.globalAlpha = 0.35
      ctx.strokeStyle = ink
      ctx.lineWidth = 1
      const gap = 56 * s
      for (let x = gap; x < w; x += gap) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, h)
        ctx.stroke()
      }
      for (let y = gap; y < h; y += gap) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.stroke()
      }
    } else if (kind === "halftone") {
      ctx.fillStyle = ink
      const gap = 22 * s
      for (let y = gap; y < h; y += gap) {
        for (let x = gap / 2; x < w; x += gap) {
          ctx.globalAlpha = 0.05 + ((x + y) % 5) * 0.015
          ctx.beginPath()
          ctx.arc(x, y, 1.6 * s, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }
    ctx.restore()
  }

  function fontOf(style, size, italic) {
    const weight = style.bold ? 700 : 500
    const posture = italic || style.italic ? "italic" : "normal"
    return posture + " " + weight + " " + size + "px " + M.fontStack(style.font)
  }

  function drawRich(env, text, highlight, box, style, color, accent, regionId) {
    const ctx = env.ctx
    const source = String(text || "")
    const content = style.upper ? source.toUpperCase() : source
    const needle = String(highlight || "").trim()
    const needleCmp = (style.upper ? needle.toUpperCase() : needle).toLowerCase()
    if (!content.trim()) {
      if (regionId) env.regions.push({ id: regionId, x: box.x, y: box.y, w: box.w, h: 8 })
      return { x: box.x, y: box.y, w: box.w, h: 0 }
    }
    const s = env.s
    let size = style.size * s * (env.short ? 0.8 : 1)
    const min = 22 * s
    const maxWidth = box.w
    let lines = []
    let lineHeight = size
    const spaceWords = content.split(/\s+/).filter(Boolean)

    function wrap(fontSize) {
      ctx.save()
      ctx.font = fontOf(style, fontSize, false)
      ctx.letterSpacing = (style.tracking || 0) * s * (fontSize / (style.size * s || 1)) + "px"
      const space = ctx.measureText(" ").width
      const built = []
      let current = []
      let width = 0
      spaceWords.forEach((word) => {
        const wordWidth = ctx.measureText(word).width
        const next = current.length ? width + space + wordWidth : wordWidth
        if (current.length && next > maxWidth) {
          built.push(current)
          current = [word]
          width = wordWidth
        } else {
          current.push(word)
          width = next
        }
      })
      if (current.length) built.push(current)
      ctx.restore()
      return { built, lh: fontSize * (style.lineHeight || 1) }
    }

    let packed = wrap(size)
    while (size > min && packed.built.length * packed.lh > box.h) {
      size -= 2 * s
      packed = wrap(size)
    }
    lines = packed.built
    lineHeight = packed.lh

    let hStart = -1
    let hEnd = -1
    if (needleCmp) {
      const joined = spaceWords.join(" ")
      const at = joined.toLowerCase().indexOf(needleCmp)
      if (at >= 0) {
        let cursor = 0
        spaceWords.forEach((word, index) => {
          const end = cursor + word.length
          if (end > at && cursor < at + needleCmp.length) {
            if (hStart < 0) hStart = index
            hEnd = index
          }
          cursor = end + 1
        })
      }
    }

    ctx.save()
    ctx.textBaseline = "top"
    let wordIndex = 0
    let y = box.y
    lines.forEach((line) => {
      const widths = line.map((word, index) => {
        const on = wordIndex + index >= hStart && wordIndex + index <= hEnd && hStart >= 0
        ctx.font = fontOf(style, size, on)
        ctx.letterSpacing = (style.tracking || 0) * s * (size / (style.size * s || 1)) + "px"
        return ctx.measureText(word).width
      })
      ctx.font = fontOf(style, size, false)
      const space = ctx.measureText(" ").width
      const lineWidth = widths.reduce((sum, value) => sum + value, 0) + space * Math.max(0, line.length - 1)
      let x = box.x
      if (style.align === "center") x = box.x + (box.w - lineWidth) / 2
      if (style.align === "right") x = box.x + box.w - lineWidth
      line.forEach((word, index) => {
        const on = wordIndex >= hStart && wordIndex <= hEnd && hStart >= 0
        ctx.font = fontOf(style, size, on)
        ctx.fillStyle = on ? accent : color
        ctx.fillText(word, x, y)
        x += widths[index] + space
        wordIndex += 1
      })
      y += lineHeight
    })
    ctx.restore()
    const bounds = { x: box.x, y: box.y, w: box.w, h: Math.max(lineHeight, y - box.y) }
    if (regionId) env.regions.push(Object.assign({ id: regionId }, bounds))
    return bounds
  }

  function tracked(ctx, text, x, y, size, color, stack, align, spacing) {
    ctx.save()
    ctx.fillStyle = color
    ctx.font = "600 " + size + "px " + stack
    ctx.letterSpacing = (spacing == null ? size * 0.16 : spacing) + "px"
    ctx.textAlign = align || "left"
    ctx.textBaseline = "top"
    ctx.fillText(text, x, y)
    ctx.restore()
  }

  function drawFooter(env, color) {
    if (env.opts && env.opts.skipFooter) return
    const ctx = env.ctx
    const s = env.s
    const y = env.h - 48 * s
    ctx.save()
    ctx.fillStyle = color
    ctx.font = "600 " + 20 * s + "px " + M.fontStack("Inter")
    ctx.textBaseline = "middle"
    ctx.textAlign = "left"
    ctx.letterSpacing = "0px"
    ctx.fillText(env.project.brand.handle || "", 56 * s, y)
    const hide =
      env.template.noSwipe ||
      !env.project.brand.showSwipe ||
      (env.opts && env.opts.isLast)
    if (!hide) {
      const label = "arrasta pro lado  →"
      ctx.font = "600 " + 18 * s + "px " + M.fontStack("Inter")
      const tw = ctx.measureText(label).width
      const pw = tw + 36 * s
      const ph = 44 * s
      const px = env.w - 48 * s - pw
      roundRect(ctx, px, y - ph / 2, pw, ph, ph / 2)
      ctx.lineWidth = 1.5 * s
      ctx.strokeStyle = color
      ctx.stroke()
      ctx.fillText(label, px + 18 * s, y)
    }
    ctx.restore()
  }

  function modes(env) {
    const colors = env.slide.colors || {}
    return {
      overlay: colors.overlay || env.template.overlay,
      opacity: colors.overlayOpacity == null ? env.template.overlayOpacity : colors.overlayOpacity,
      texture: colors.texture || env.template.texture || "none",
    }
  }

  function ink(style, fallback) {
    if (style && style.customColor && style.color) return style.color
    return fallback
  }

  function rule(ctx, x, y, w, color, weight) {
    ctx.save()
    ctx.fillStyle = color
    ctx.fillRect(x, y, w, weight)
    ctx.restore()
  }

  const LAYOUTS = {
    "dark-glow"(env) {
      const { ctx, w, h, s, pal, slide, project } = env
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, w, h)
      paintPhoto(env, { x: 0, y: 0, w, h, radius: 0 })
      const mode = modes(env)
      paintOverlay(ctx, w, h, mode.overlay, mode.opacity)
      paintTexture(ctx, w, h, mode.texture, s, "rgba(255,255,255,.35)")
      rad(ctx, w * 0.82, h * 0.16, w * 0.42, pal.accent, 0.35)
      tracked(ctx, project.brand.tag || "NOTA", 64 * s, 64 * s, 16 * s, pal.accent2, M.fontStack("Inter"), "left", 3 * s)
      tracked(ctx, slide.kicker || "01", 64 * s, 108 * s, 18 * s, pal.accent, M.fontStack("Instrument Serif"), "left", 0)
      const head = drawRich(env, slide.headline, slide.highlight, { x: 64 * s, y: h * 0.52, w: w - 120 * s, h: h * 0.24 }, slide.headlineStyle, ink(slide.headlineStyle, pal.text), pal.accent, "headline")
      rule(ctx, 64 * s, head.y + head.h + 16 * s, 120 * s, pal.accent2, 2 * s)
      drawRich(env, slide.body, "", { x: 64 * s, y: head.y + head.h + 32 * s, w: w - 160 * s, h: 140 * s }, slide.bodyStyle, ink(slide.bodyStyle, pal.muted), pal.accent, "body")
      drawFooter(env, pal.text)
    },
    "editorial-claro"(env) {
      const { ctx, w, h, s, pal, slide, project } = env
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, w, h)
      paintTexture(ctx, w, h, modes(env).texture, s)
      tracked(ctx, project.brand.name || "Editorial", 64 * s, 52 * s, 15 * s, pal.accent, M.fontStack("Inter"), "left", 2.4 * s)
      tracked(ctx, slide.kicker + "  /  " + (project.brand.tag || "SÉRIE"), w - 64 * s, 52 * s, 14 * s, pal.muted, M.fontStack("Inter"), "right", 1.5 * s)
      const photoH = h * (env.short ? 0.36 : 0.42)
      paintPhoto(env, { x: 64 * s, y: 100 * s, w: w - 128 * s, h: photoH, radius: 18 * s })
      const head = drawRich(env, slide.headline, slide.highlight, { x: 64 * s, y: 120 * s + photoH, w: w - 128 * s, h: h * 0.24 }, slide.headlineStyle, ink(slide.headlineStyle, pal.text), pal.accent, "headline")
      rule(ctx, 64 * s, head.y + head.h + 12 * s, 88 * s, pal.accent, 3 * s)
      drawRich(env, slide.body, "", { x: 64 * s, y: head.y + head.h + 28 * s, w: w * 0.72, h: 150 * s }, slide.bodyStyle, ink(slide.bodyStyle, pal.muted), pal.accent, "body")
      drawFooter(env, pal.ink)
    },
    "colagem-pop"(env) {
      const { ctx, w, h, s, pal, slide, project } = env
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, w, h)
      paintTexture(ctx, w, h, "noise", s)
      ctx.save()
      ctx.translate(40 * s, 70 * s)
      ctx.rotate(-0.04)
      ctx.fillStyle = pal.accent
      ctx.fillRect(0, 0, 180 * s, 18 * s)
      ctx.restore()
      paintPhoto(env, { x: w * 0.34, y: 90 * s, w: w * 0.56, h: h * 0.46, radius: 10 * s }, -0.07)
      ctx.save()
      ctx.fillStyle = pal.accent2
      ctx.beginPath()
      ctx.arc(w * 0.3, 150 * s, 54 * s, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = "#fff"
      ctx.font = "700 " + 18 * s + "px " + M.fontStack("Inter")
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(slide.kicker || "01", w * 0.3, 150 * s)
      ctx.restore()
      ctx.fillStyle = pal.ink
      roundRect(ctx, 48 * s, h * 0.58, w - 96 * s, h * 0.3, 18 * s)
      ctx.globalAlpha = 0.92
      ctx.fill()
      ctx.globalAlpha = 1
      const onDark = env.project.theme !== "light"
      const headColor = onDark ? pal.bg : "#fff"
      const head = drawRich(env, slide.headline, slide.highlight, { x: 72 * s, y: h * 0.6, w: w - 140 * s, h: h * 0.16 }, slide.headlineStyle, ink(slide.headlineStyle, headColor), pal.accent2, "headline")
      drawRich(env, slide.body, "", { x: 72 * s, y: head.y + head.h + 8 * s, w: w * 0.7, h: 90 * s }, slide.bodyStyle, ink(slide.bodyStyle, pal.accent), pal.accent2, "body")
      tracked(ctx, project.brand.handle || "", 64 * s, h - 52 * s, 18 * s, pal.ink, M.fontStack("Caveat"), "left", 0)
      if (!env.template.noSwipe && project.brand.showSwipe && !(env.opts && env.opts.isLast) && slide.role !== "cta") {
        tracked(ctx, "arrasta →", w - 64 * s, h - 52 * s, 22 * s, pal.accent, M.fontStack("Caveat"), "right", 0)
      }
      env.opts = Object.assign({}, env.opts, { skipFooter: true })
    },
    chapado(env) {
      const { ctx, w, h, s, pal, slide } = env
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, w, h)
      ctx.save()
      ctx.globalAlpha = 0.16
      ctx.fillStyle = "#fff"
      ctx.font = "700 " + 420 * s + "px " + M.fontStack("Anton")
      ctx.textBaseline = "top"
      ctx.fillText(slide.kicker || "01", 40 * s, 40 * s)
      ctx.restore()
      paintPhoto(env, { x: w * 0.52, y: h * 0.16, w: w * 0.4, h: h * 0.52, radius: 28 * s })
      const head = drawRich(env, slide.headline, slide.highlight, { x: 48 * s, y: h * 0.24, w: w * 0.46, h: h * 0.34 }, slide.headlineStyle, ink(slide.headlineStyle, "#fff"), pal.ink, "headline")
      drawRich(env, slide.body, "", { x: 48 * s, y: Math.max(head.y + head.h + 20 * s, h * 0.72), w: w * 0.78, h: 140 * s }, slide.bodyStyle, ink(slide.bodyStyle, pal.muted), pal.card, "body")
      drawFooter(env, pal.card)
    },
    clinico(env) {
      const { ctx, w, h, s, pal, slide, project } = env
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = pal.accent
      ctx.fillRect(0, 0, 14 * s, h)
      tracked(ctx, "NOTA CLÍNICA", 64 * s, 64 * s, 15 * s, pal.accent, M.fontStack("Inter"), "left", 3 * s)
      tracked(ctx, project.brand.name || "", w - 64 * s, 64 * s, 15 * s, pal.muted, M.fontStack("Inter"), "right", 1 * s)
      ctx.save()
      ctx.globalAlpha = 0.12
      ctx.fillStyle = pal.accent
      ctx.font = "500 " + 280 * s + "px " + M.fontStack("Instrument Serif")
      ctx.textBaseline = "top"
      ctx.fillText(slide.kicker || "01", w - 360 * s, 120 * s)
      ctx.restore()
      const head = drawRich(env, slide.headline, slide.highlight, { x: 64 * s, y: h * 0.22, w: w - 140 * s, h: h * 0.28 }, slide.headlineStyle, ink(slide.headlineStyle, pal.text), pal.accent, "headline")
      rule(ctx, 64 * s, head.y + head.h + 16 * s, w - 128 * s, pal.line, 1)
      drawRich(env, slide.body, "", { x: 64 * s, y: head.y + head.h + 36 * s, w: w * 0.62, h: 180 * s }, slide.bodyStyle, ink(slide.bodyStyle, pal.muted), pal.accent, "body")
      paintPhoto(env, { x: w - 300 * s, y: h - 360 * s, w: 210 * s, h: 210 * s, radius: 105 * s })
      drawFooter(env, pal.accent)
    },
    "clean-luxury"(env) {
      const { ctx, w, h, s, pal, slide, project } = env
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, w, h)
      ctx.strokeStyle = pal.line
      ctx.lineWidth = 1.5 * s
      ctx.strokeRect(36 * s, 36 * s, w - 72 * s, h - 72 * s)
      ctx.strokeRect(48 * s, 48 * s, w - 96 * s, h - 96 * s)
      tracked(ctx, project.brand.name || "MAISON", w / 2, 78 * s, 16 * s, pal.accent, M.fontStack("Inter"), "center", 4 * s)
      paintPhoto(env, { x: w * 0.18, y: 130 * s, w: w * 0.64, h: h * (env.short ? 0.3 : 0.36), radius: 180 * s })
      const mode = modes(env)
      if (mode.overlay && mode.overlay !== "none") paintOverlay(ctx, w, h, mode.overlay, mode.opacity * 0.5)
      const head = drawRich(env, slide.headline, slide.highlight, { x: 100 * s, y: h * 0.56, w: w - 200 * s, h: h * 0.18 }, slide.headlineStyle, ink(slide.headlineStyle, pal.text), pal.accent, "headline")
      drawRich(env, slide.body, "", { x: 140 * s, y: head.y + head.h + 16 * s, w: w - 280 * s, h: 120 * s }, slide.bodyStyle, ink(slide.bodyStyle, pal.muted), pal.accent, "body")
      tracked(ctx, slide.kicker || "", w / 2, h - 92 * s, 14 * s, pal.accent, M.fontStack("Inter"), "center", 3 * s)
      drawFooter(env, pal.ink)
    },
    "luxo-escuro"(env) {
      const { ctx, w, h, s, pal, slide, project } = env
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, w, h)
      paintPhoto(env, { x: 0, y: 0, w: w * 0.42, h, radius: 0 })
      paintOverlay(ctx, w * 0.42, h, "full-dark", 0.15)
      ctx.fillStyle = pal.bg
      ctx.fillRect(w * 0.42, 0, w * 0.58, h)
      ctx.save()
      ctx.globalAlpha = 0.9
      ctx.strokeStyle = pal.accent
      ctx.lineWidth = 2 * s
      ctx.font = "700 " + (env.short ? 220 : 300) * s + "px " + M.fontStack("Bebas Neue")
      ctx.strokeText(slide.kicker || "01", w * 0.46, h * 0.2)
      ctx.restore()
      tracked(ctx, project.brand.tag || "ALTO PADRÃO", w * 0.48, h * 0.4, 15 * s, pal.accent, M.fontStack("Inter"), "left", 2.5 * s)
      const head = drawRich(env, slide.headline, slide.highlight, { x: w * 0.48, y: h * 0.46, w: w * 0.46, h: h * 0.24 }, slide.headlineStyle, ink(slide.headlineStyle, pal.text), pal.accent, "headline")
      rule(ctx, w * 0.48, head.y + head.h + 12 * s, 100 * s, pal.accent, 2 * s)
      drawRich(env, slide.body, "", { x: w * 0.48, y: head.y + head.h + 28 * s, w: w * 0.44, h: 140 * s }, slide.bodyStyle, ink(slide.bodyStyle, pal.muted), pal.accent, "body")
      drawFooter(env, pal.accent)
    },
    "dark-sport"(env) {
      const { ctx, w, h, s, pal, slide, project } = env
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, w, h)
      paintPhoto(env, { x: 0, y: 0, w, h, radius: 0 })
      const mode = modes(env)
      paintOverlay(ctx, w, h, mode.overlay, Math.max(mode.opacity, 0.45))
      paintTexture(ctx, w, h, mode.texture, s, pal.accent)
      ctx.fillStyle = pal.accent
      ctx.save()
      ctx.translate(0, h * 0.12)
      ctx.rotate(-0.08)
      ctx.fillRect(-40 * s, 0, w + 80 * s, 18 * s)
      ctx.restore()
      tracked(ctx, project.brand.tag || "TREINO", 56 * s, 56 * s, 16 * s, pal.accent, M.fontStack("Inter"), "left", 3 * s)
      ctx.fillStyle = pal.accent
      ctx.font = "700 " + 28 * s + "px " + M.fontStack("Anton")
      ctx.textBaseline = "top"
      ctx.fillText(slide.kicker || "01", 56 * s, 96 * s)
      const head = drawRich(env, slide.headline, slide.highlight, { x: 56 * s, y: h * 0.5, w: w - 110 * s, h: h * 0.26 }, slide.headlineStyle, ink(slide.headlineStyle, "#fff"), pal.accent, "headline")
      drawRich(env, slide.body, "", { x: 56 * s, y: head.y + head.h + 16 * s, w: w - 140 * s, h: 120 * s }, slide.bodyStyle, ink(slide.bodyStyle, pal.muted), pal.accent, "body")
      drawFooter(env, "#fff")
    },
    botanico(env) {
      const { ctx, w, h, s, pal, slide, project } = env
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, w, h)
      paintPhoto(env, { x: 0, y: 0, w, h, radius: 0 })
      const card = { x: 64 * s, y: h * 0.2, w: w - 128 * s, h: h * (env.short ? 0.62 : 0.58) }
      ctx.save()
      roundRect(ctx, card.x, card.y, card.w, card.h, 36 * s)
      ctx.fillStyle = pal.card
      ctx.shadowColor = "rgba(20,40,30,.16)"
      ctx.shadowBlur = 30 * s
      ctx.fill()
      ctx.shadowBlur = 0
      ctx.strokeStyle = pal.line
      ctx.lineWidth = 1.5 * s
      ctx.stroke()
      ctx.restore()
      tracked(ctx, project.brand.name || "CASA", card.x + 36 * s, card.y + 32 * s, 15 * s, pal.accent, M.fontStack("Inter"), "left", 2.6 * s)
      tracked(ctx, slide.kicker || "01", card.x + card.w - 36 * s, card.y + 32 * s, 15 * s, pal.muted, M.fontStack("Inter"), "right", 2 * s)
      const head = drawRich(env, slide.headline, slide.highlight, { x: card.x + 36 * s, y: card.y + 90 * s, w: card.w - 72 * s, h: card.h * 0.42 }, slide.headlineStyle, ink(slide.headlineStyle, pal.text), pal.accent, "headline")
      drawRich(env, slide.body, "", { x: card.x + 36 * s, y: head.y + head.h + 16 * s, w: card.w - 72 * s, h: 140 * s }, slide.bodyStyle, ink(slide.bodyStyle, pal.muted), pal.accent, "body")
      drawFooter(env, pal.ink)
    },
    fashion(env) {
      const { ctx, w, h, s, pal, slide, project } = env
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, w, h)
      const mast = (project.brand.name || "REVISTA").toUpperCase()
      tracked(ctx, mast, w / 2, 36 * s, 42 * s, pal.text, M.fontStack("Playfair Display"), "center", 8 * s)
      rule(ctx, 48 * s, 96 * s, w - 96 * s, pal.line, 1)
      tracked(ctx, slide.kicker || "Nº 12", 56 * s, 108 * s, 14 * s, pal.accent, M.fontStack("Inter"), "left", 2 * s)
      tracked(ctx, project.brand.tag || "MODA", w - 56 * s, 108 * s, 14 * s, pal.muted, M.fontStack("Inter"), "right", 2 * s)
      const photoY = 150 * s
      const photoH = h * (env.short ? 0.4 : 0.5)
      paintPhoto(env, { x: 48 * s, y: photoY, w: w - 96 * s, h: photoH, radius: 8 * s })
      ctx.save()
      const fade = ctx.createLinearGradient(0, photoY + photoH * 0.45, 0, photoY + photoH)
      fade.addColorStop(0, "rgba(0,0,0,0)")
      fade.addColorStop(1, "rgba(0,0,0,.55)")
      ctx.fillStyle = fade
      ctx.fillRect(48 * s, photoY, w - 96 * s, photoH)
      ctx.restore()
      const head = drawRich(env, slide.headline, slide.highlight, { x: 56 * s, y: photoY + photoH - 20 * s, w: w - 120 * s, h: h * 0.16 }, slide.headlineStyle, ink(slide.headlineStyle, pal.text), pal.accent, "headline")
      drawRich(env, slide.body, "", { x: 56 * s, y: head.y + head.h + 12 * s, w: w * 0.7, h: 100 * s }, slide.bodyStyle, ink(slide.bodyStyle, pal.muted), pal.accent, "body")
      drawFooter(env, pal.text)
    },
    threads(env) {
      const { ctx, w, h, s, pal, slide, project } = env
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, w, h)
      const card = { x: 54 * s, y: 70 * s, w: w - 108 * s, h: h - 140 * s }
      ctx.save()
      roundRect(ctx, card.x, card.y, card.w, card.h, 28 * s)
      ctx.fillStyle = pal.card
      ctx.shadowColor = "rgba(0,0,0,.08)"
      ctx.shadowBlur = 24 * s
      ctx.fill()
      ctx.restore()
      const avatar = 64 * s
      ctx.fillStyle = pal.accent
      ctx.beginPath()
      ctx.arc(card.x + 48 * s + avatar / 2, card.y + 48 * s + avatar / 2, avatar / 2, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = "#fff"
      ctx.font = "700 " + 26 * s + "px " + M.fontStack("Inter")
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      const initial = (project.brand.name || "N").trim().charAt(0).toUpperCase()
      ctx.fillText(initial, card.x + 48 * s + avatar / 2, card.y + 48 * s + avatar / 2)
      ctx.textAlign = "left"
      ctx.textBaseline = "top"
      ctx.fillStyle = pal.text
      ctx.font = "700 " + 26 * s + "px " + M.fontStack("Inter")
      ctx.fillText(project.brand.name || "Marca", card.x + 130 * s, card.y + 52 * s)
      ctx.fillStyle = pal.muted
      ctx.font = "500 " + 20 * s + "px " + M.fontStack("Inter")
      ctx.fillText(project.brand.handle || "", card.x + 130 * s, card.y + 84 * s)
      ctx.fillStyle = pal.accent
      ctx.beginPath()
      ctx.arc(card.x + card.w - 56 * s, card.y + 70 * s, 8 * s, 0, Math.PI * 2)
      ctx.fill()
      const head = drawRich(env, slide.headline, slide.highlight, { x: card.x + 40 * s, y: card.y + 150 * s, w: card.w - 80 * s, h: card.h * 0.34 }, slide.headlineStyle, ink(slide.headlineStyle, pal.text), pal.accent, "headline")
      drawRich(env, slide.body, "", { x: card.x + 40 * s, y: head.y + head.h + 18 * s, w: card.w - 80 * s, h: 180 * s }, slide.bodyStyle, ink(slide.bodyStyle, pal.muted), pal.accent, "body")
      const iconY = card.y + card.h - 70 * s
      ctx.strokeStyle = pal.muted
      ctx.lineWidth = 2 * s
      ;[0, 1, 2].forEach((i) => {
        ctx.strokeRect(card.x + 48 * s + i * 70 * s, iconY, 28 * s, 22 * s)
      })
      env.opts = Object.assign({}, env.opts, { skipFooter: true })
    },
    blueprint(env) {
      const { ctx, w, h, s, pal, slide, project } = env
      ctx.fillStyle = pal.bg
      ctx.fillRect(0, 0, w, h)
      paintTexture(ctx, w, h, "grid", s, pal.accent)
      paintPhoto(env, { x: w * 0.52, y: h * 0.18, w: w * 0.4, h: h * 0.42, radius: 0 })
      const mark = 28 * s
      ctx.strokeStyle = pal.accent
      ctx.lineWidth = 1.5 * s
      ;[[48 * s, 48 * s], [w - 48 * s, 48 * s], [48 * s, h - 48 * s], [w - 48 * s, h - 48 * s]].forEach(([x, y], index) => {
        ctx.beginPath()
        ctx.moveTo(x + (index % 2 ? -mark : mark), y)
        ctx.lineTo(x, y)
        ctx.lineTo(x, y + (index > 1 ? -mark : mark))
        ctx.stroke()
      })
      tracked(ctx, "SYS  /  " + (slide.kicker || "FIG. 01"), 64 * s, 72 * s, 16 * s, pal.accent, M.fontStack("Space Grotesk"), "left", 2 * s)
      tracked(ctx, project.brand.tag || "TECH", w - 64 * s, 72 * s, 16 * s, pal.muted, M.fontStack("Space Grotesk"), "right", 2 * s)
      ctx.fillStyle = pal.accent
      ctx.font = "600 " + 22 * s + "px " + M.fontStack("Space Grotesk")
      ctx.textBaseline = "top"
      ctx.fillText("> " + (project.brand.name || "sistema"), 64 * s, 120 * s)
      const head = drawRich(env, slide.headline, slide.highlight, { x: 64 * s, y: h * 0.48, w: w - 120 * s, h: h * 0.22 }, slide.headlineStyle, ink(slide.headlineStyle, pal.text), pal.accent, "headline")
      rule(ctx, 64 * s, head.y + head.h + 14 * s, w - 128 * s, pal.line, 1)
      drawRich(env, slide.body, "", { x: 64 * s, y: head.y + head.h + 32 * s, w: w - 140 * s, h: 140 * s }, slide.bodyStyle, ink(slide.bodyStyle, pal.muted), pal.accent, "body")
      tracked(ctx, "X " + Math.round(w) + "   Y " + Math.round(h), 64 * s, h - 64 * s, 14 * s, pal.accent, M.fontStack("Space Grotesk"), "left", 1.4 * s)
      env.opts = Object.assign({}, env.opts, { skipFooter: true })
    },
  }

  M.paint = function paint(ctx, project, slide, w, h, opts) {
    const template = M.templateById(project.templateId)
    const pal = M.resolvePalette(project, slide, template)
    const env = {
      ctx,
      project,
      slide,
      w,
      h,
      s: w / 1080,
      short: h / w < 1.2,
      pal,
      template,
      img: opts && opts.img,
      opts: opts || {},
      regions: [],
    }
    ctx.save()
    ctx.textBaseline = "alphabetic"
    ctx.textAlign = "left"
    ctx.letterSpacing = "0px"
    ctx.filter = "none"
    ctx.globalAlpha = 1
    const draw = LAYOUTS[template.id] || LAYOUTS["dark-glow"]
    draw(env)
    ctx.restore()
    return env.regions
  }

  M.paintCanvas = async function paintCanvas(canvas, project, slide, opts) {
    const ratio = M.RATIOS[project.ratio] || M.RATIOS["4:5"]
    const scale = (opts && opts.scale) || 1
    const dw = Math.max(1, Math.round(ratio.w * scale))
    const dh = Math.max(1, Math.round(ratio.h * scale))
    if (canvas.width !== dw) canvas.width = dw
    if (canvas.height !== dh) canvas.height = dh
    const ctx = canvas.getContext("2d")
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    const img = await M.loadImage(slide.media && slide.media.src)
    const regions = M.paint(ctx, project, slide, ratio.w, ratio.h, Object.assign({}, opts, { img }))
    return { regions, w: ratio.w, h: ratio.h }
  }
})(window)
