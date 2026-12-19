/* Sete estilos de desenho e movimento. O preview e o vídeo usam o mesmo quadro. */
;(function (root) {
  const M = root.Maquina || (root.Maquina = {})

  M.ANIMATION_STYLES = [
    { id: "", label: "Sem estilo" },
    { id: "kinetic-text", label: "Texto Cinético" },
    { id: "living-gradient", label: "Gradiente Vivo" },
    { id: "mask-reveal", label: "Reveal com Máscara" },
    { id: "number-counter", label: "Contador Numérico" },
    { id: "light-sweep", label: "Brilho que Passa" },
    { id: "parallax-depth", label: "Parallax 2.5D" },
    { id: "logo-timeline", label: "Reveal Timeline" },
  ]

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value))
  }

  function easeOut(t) {
    return 1 - Math.pow(1 - clamp(t, 0, 1), 3)
  }

  function overshoot(t) {
    const x = clamp(t, 0, 1)
    const c = 1.70158
    return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2)
  }

  function loopTime(env, seconds) {
    const span = seconds || 4
    if (env.opts && env.opts.animate) return ((env.opts.time || 0) % span) / span
    return 0.82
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

  function wordsOf(text) {
    return String(text || "")
      .replace(/\*/g, "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 8)
  }

  function metricNumber(slide) {
    const raw = String((slide && slide.metric) || "81000")
    const digits = raw.replace(/[^\d]/g, "")
    return { raw: raw, value: digits ? Number(digits) : 81000, prefix: /r\$/i.test(raw) ? "R$ " : "" }
  }

  function formatMetric(value, prefix) {
    return prefix + Math.round(value).toLocaleString("pt-BR")
  }

  M.paintMotionStyle = function paintMotionStyle(env, style, box) {
    const ctx = env.ctx
    const s = env.s
    const t = loopTime(env, 4)
    const slide = env.slide || {}
    const title = String(slide.headline || "Ultra Studio").replace(/\*/g, "")
    ctx.save()
    roundRect(ctx, box.x, box.y, box.w, box.h, 18 * s)
    ctx.clip()

    if (style === "living-gradient") {
      ctx.fillStyle = "#0B0B0B"
      ctx.fillRect(box.x, box.y, box.w, box.h)
      const blobs = [
        { c: "#E63950", x: 0.28, y: 0.38, r: 0.42 },
        { c: "#F04A14", x: 0.7, y: 0.32, r: 0.36 },
        { c: "#F5F0EC", x: 0.52, y: 0.72, r: 0.3 },
        { c: "#1E88E5", x: 0.22, y: 0.78, r: 0.24 },
      ]
      blobs.forEach((blob, index) => {
        const x = box.x + box.w * (blob.x + Math.sin(t * Math.PI * 2 + index) * 0.08)
        const y = box.y + box.h * (blob.y + Math.cos(t * Math.PI * 2 + index * 1.3) * 0.07)
        const g = ctx.createRadialGradient(x, y, 0, x, y, box.w * blob.r)
        g.addColorStop(0, blob.c)
        g.addColorStop(1, "rgba(11,11,11,0)")
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(x, y, box.w * blob.r, 0, Math.PI * 2)
        ctx.fill()
      })
      ;["#E63950", "#F04A14", "#0B0B0B", "#F5F0EC"].forEach((color, index) => {
        roundRect(ctx, box.x + 18 * s + index * 34 * s, box.y + box.h - 36 * s, 26 * s, 16 * s, 8 * s)
        ctx.fillStyle = color
        ctx.fill()
      })
    } else if (style === "mask-reveal") {
      ctx.fillStyle = "#111114"
      ctx.fillRect(box.x, box.y, box.w, box.h)
      const reveal = easeOut(t < 0.75 ? t / 0.75 : 1)
      ctx.save()
      ctx.beginPath()
      ctx.rect(box.x, box.y, box.w * reveal, box.h)
      ctx.clip()
      ctx.fillStyle = "#F7F7F9"
      ctx.fillRect(box.x, box.y, box.w, box.h)
      ctx.fillStyle = "#111111"
      ctx.font = "800 " + 36 * s + "px " + M.fontStack("Inter")
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(title.slice(0, 28), box.x + box.w / 2, box.y + box.h / 2, box.w - 40 * s)
      ctx.restore()
      const barX = box.x + box.w * reveal
      const glow = ctx.createLinearGradient(barX - 18 * s, 0, barX + 8 * s, 0)
      glow.addColorStop(0, "rgba(230,57,80,0)")
      glow.addColorStop(1, "rgba(230,57,80,0.95)")
      ctx.fillStyle = glow
      ctx.fillRect(barX - 18 * s, box.y, 26 * s, box.h)
    } else if (style === "number-counter") {
      ctx.fillStyle = "#0D0D0F"
      ctx.fillRect(box.x, box.y, box.w, box.h)
      const metric = metricNumber(slide)
      const shown = metric.value * easeOut(t)
      ctx.fillStyle = "#FFFFFF"
      ctx.font = "800 " + 64 * s + "px " + M.fontStack("Inter")
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(formatMetric(shown, metric.prefix), box.x + box.w / 2, box.y + box.h * 0.46)
      const dots = 8
      for (let i = 0; i < dots; i++) {
        const on = i / (dots - 1) <= t
        ctx.beginPath()
        ctx.arc(box.x + box.w / 2 + (i - 3.5) * 18 * s, box.y + box.h - 36 * s, 4 * s, 0, Math.PI * 2)
        ctx.fillStyle = on ? "#E63950" : "rgba(255,255,255,.28)"
        ctx.fill()
      }
    } else if (style === "light-sweep") {
      ctx.fillStyle = "#0B0B0C"
      ctx.fillRect(box.x, box.y, box.w, box.h)
      ctx.fillStyle = "#FFFFFF"
      ctx.font = "800 " + 42 * s + "px " + M.fontStack("Anton")
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(title.slice(0, 22).toUpperCase(), box.x + box.w / 2, box.y + box.h / 2, box.w - 36 * s)
      const sweep = box.x - box.w * 0.3 + t * box.w * 1.5
      const shine = ctx.createLinearGradient(sweep, box.y, sweep + 70 * s, box.y + box.h)
      shine.addColorStop(0, "rgba(255,255,255,0)")
      shine.addColorStop(0.5, "rgba(255,255,255,0.55)")
      shine.addColorStop(1, "rgba(255,255,255,0)")
      ctx.fillStyle = shine
      ctx.fillRect(box.x, box.y, box.w, box.h)
    } else if (style === "parallax-depth") {
      ctx.fillStyle = "#EFEFF2"
      ctx.fillRect(box.x, box.y, box.w, box.h)
      const layers = [
        { label: "FUNDO", color: "#D9D9DE", dx: Math.sin(t * Math.PI * 2) * 10, dy: 18 },
        { label: "MEIO", color: "#1A1A1E", dx: Math.sin(t * Math.PI * 2 + 1) * 18, dy: 0 },
        { label: "FRENTE", color: "#E63950", dx: Math.sin(t * Math.PI * 2 + 2) * 28, dy: -16 },
      ]
      layers.forEach((layer, index) => {
        const w = box.w * (0.72 - index * 0.08)
        const h = box.h * 0.28
        const x = box.x + (box.w - w) / 2 + layer.dx * s
        const y = box.y + 36 * s + index * (h * 0.72) + layer.dy * s
        roundRect(ctx, x, y, w, h, 16 * s)
        ctx.fillStyle = layer.color
        ctx.fill()
        ctx.fillStyle = index === 0 ? "#333" : "#fff"
        ctx.font = "800 " + 14 * s + "px " + M.fontStack("Inter")
        ctx.textAlign = "left"
        ctx.textBaseline = "middle"
        ctx.fillText(layer.label, x + 16 * s, y + h / 2)
      })
    } else if (style === "logo-timeline") {
      ctx.fillStyle = "#0A0A0A"
      ctx.fillRect(box.x, box.y, box.w, box.h)
      const tracks = [
        { label: "Draw", color: "#E8541A" },
        { label: "Fill", color: "#F6F6F7" },
        { label: "Sweep", color: "#C8320A" },
      ]
      tracks.forEach((track, index) => {
        const y = box.y + 36 * s + index * 36 * s
        ctx.fillStyle = "rgba(255,255,255,.7)"
        ctx.font = "700 " + 13 * s + "px " + M.fontStack("Inter")
        ctx.textAlign = "left"
        ctx.textBaseline = "middle"
        ctx.fillText(track.label, box.x + 18 * s, y)
        ctx.fillStyle = "rgba(255,255,255,.12)"
        ctx.fillRect(box.x + 78 * s, y - 4 * s, box.w - 110 * s, 8 * s)
        ctx.fillStyle = track.color
        ctx.fillRect(box.x + 78 * s, y - 4 * s, (box.w - 110 * s) * clamp(t * 1.15 - index * 0.08, 0, 1), 8 * s)
      })
      const playX = box.x + 78 * s + (box.w - 110 * s) * t
      ctx.fillStyle = "#FFFFFF"
      ctx.fillRect(playX, box.y + 22 * s, 2 * s, 110 * s)
      ctx.fillStyle = "rgba(255,255,255,.7)"
      ctx.font = "700 " + 12 * s + "px " + M.fontStack("Inter")
      ctx.fillText("00:0" + Math.min(4, Math.floor(t * 4)) + " / 00:04", box.x + 18 * s, box.y + box.h - 78 * s)
      ctx.globalAlpha = easeOut(t)
      ctx.fillStyle = "#FFFFFF"
      ctx.font = "800 " + 28 * s + "px " + M.fontStack("Anton")
      ctx.textAlign = "center"
      ctx.fillText(title.slice(0, 18).toUpperCase(), box.x + box.w / 2, box.y + box.h - 36 * s, box.w - 32 * s)
      ctx.globalAlpha = 1
    } else {
      ctx.fillStyle = "#101014"
      ctx.fillRect(box.x, box.y, box.w, box.h)
      const words = wordsOf(title)
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      words.forEach((word, index) => {
        const local = overshoot((t * 1.15) - index * 0.08)
        const alpha = clamp(local, 0, 1)
        const y = box.y + box.h * 0.28 + index * 34 * s + (1 - alpha) * 28 * s + Math.sin(t * Math.PI * 2 + index) * 3 * s
        ctx.globalAlpha = alpha
        ctx.fillStyle = index === words.length - 1 ? "#E63950" : "#FFFFFF"
        ctx.font = "800 " + 28 * s + "px " + M.fontStack("Inter")
        ctx.fillText(word, box.x + box.w / 2, y, box.w - 28 * s)
      })
      ctx.globalAlpha = 1
    }
    ctx.restore()
  }
})(window)
