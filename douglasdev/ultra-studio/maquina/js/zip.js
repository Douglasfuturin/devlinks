/* Empacotador ZIP (método STORE) em JS puro. PNGs já vêm comprimidos. */
;(function (root) {
  const M = root.Maquina || (root.Maquina = {})
  const CRC = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    CRC[n] = c >>> 0
  }

  function crc32(data) {
    let c = 0xffffffff
    for (let i = 0; i < data.length; i++) c = CRC[(c ^ data[i]) & 0xff] ^ (c >>> 8)
    return (c ^ 0xffffffff) >>> 0
  }

  function u16(view, offset, value) {
    view.setUint16(offset, value, true)
  }

  function u32(view, offset, value) {
    view.setUint32(offset, value, true)
  }

  M.zip = function zip(files) {
    const encoder = new TextEncoder()
    const now = new Date()
    const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)
    const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()
    const locals = []
    const centrals = []
    let offset = 0

    files.forEach((file) => {
      const name = encoder.encode(file.name)
      const data = file.data instanceof Uint8Array ? file.data : new Uint8Array(file.data)
      const crc = crc32(data)
      const local = new Uint8Array(30 + name.length + data.length)
      const view = new DataView(local.buffer)
      u32(view, 0, 0x04034b50)
      u16(view, 4, 20)
      u16(view, 8, 0)
      u16(view, 10, time)
      u16(view, 12, date)
      u32(view, 14, crc)
      u32(view, 18, data.length)
      u32(view, 22, data.length)
      u16(view, 26, name.length)
      local.set(name, 30)
      local.set(data, 30 + name.length)
      locals.push(local)

      const central = new Uint8Array(46 + name.length)
      const centralView = new DataView(central.buffer)
      u32(centralView, 0, 0x02014b50)
      u16(centralView, 4, 20)
      u16(centralView, 6, 20)
      u16(centralView, 12, time)
      u16(centralView, 14, date)
      u32(centralView, 16, crc)
      u32(centralView, 20, data.length)
      u32(centralView, 24, data.length)
      u16(centralView, 28, name.length)
      u32(centralView, 42, offset)
      central.set(name, 46)
      centrals.push(central)
      offset += local.length
    })

    const centralSize = centrals.reduce((sum, chunk) => sum + chunk.length, 0)
    const end = new Uint8Array(22)
    const endView = new DataView(end.buffer)
    u32(endView, 0, 0x06054b50)
    u16(endView, 8, files.length)
    u16(endView, 10, files.length)
    u32(endView, 12, centralSize)
    u32(endView, 16, offset)

    const out = new Uint8Array(offset + centralSize + 22)
    let cursor = 0
    locals.forEach((chunk) => {
      out.set(chunk, cursor)
      cursor += chunk.length
    })
    centrals.forEach((chunk) => {
      out.set(chunk, cursor)
      cursor += chunk.length
    })
    out.set(end, cursor)
    return out
  }
})(window)
