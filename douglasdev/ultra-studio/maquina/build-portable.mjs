import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"

const root = path.dirname(fileURLToPath(import.meta.url))
const htmlPath = path.join(root, "index.html")
const outDir = path.join(root, "pacote")
const outFile = path.join(outDir, "maquina-carrosseis-ultra-studio.html")

const scripts = ["js/zip.js", "js/templates.js", "js/engine.js", "js/render.js", "js/app.js"]
let html = fs.readFileSync(htmlPath, "utf8")
const css = fs.readFileSync(path.join(root, "css/app.css"), "utf8")
const js = scripts
  .map((file) => fs.readFileSync(path.join(root, file), "utf8"))
  .join("\n")
  .replace(/<\/script/gi, "<\\/script")
  .replaceAll("../assets/", "../../assets/")

if (!html.includes('href="css/app.css"')) {
  throw new Error("index.html sem o CSS da Máquina")
}
html = html.replace('<link rel="stylesheet" href="css/app.css" />', "<style>\n" + css + "\n</style>")
const scriptBlock = scripts
  .map((file) => `<script src="${file}"></script>`)
  .join("\n")
if (!html.includes(scriptBlock) && !html.includes('<script src="js/app.js"></script>')) {
  throw new Error("index.html sem os scripts da Máquina")
}
for (const file of scripts) {
  html = html.replace(`<script src="${file}"></script>\n`, "")
}
html = html.replace("</body>", "<script>\n" + js + "\n</script>\n  </body>")
html = html.replace(
  /\s*<a class="back-link" id="offline-download"[^>]*>[\s\S]*?<\/a>/,
  ""
)
html = html.replace(
  '<link rel="icon" href="../../../assets/favicon.svg" type="image/svg+xml" />',
  '<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 16 16%22%3E%3Ccircle cx=%228%22 cy=%228%22 r=%227%22 fill=%22%23F04A14%22/%3E%3C/svg%3E" />'
)
if (html.includes('src="js/') || html.includes('href="css/')) {
  throw new Error("O HTML portátil ainda aponta para arquivo externo")
}
if (!html.includes("Conectar ao Claude") && !html.includes("claude-tab-api")) {
  throw new Error("O painel do Claude não entrou no HTML portátil")
}

fs.mkdirSync(outDir, { recursive: true })
fs.writeFileSync(outFile, html)
fs.writeFileSync(path.join(outDir, "favicon.ico"), "")
fs.writeFileSync(
  path.join(outDir, "LEIA-ME.txt"),
  [
    "Máquina de Carrosséis · Ultra Studio",
    "Versão offline, um arquivo só.",
    "",
    "1. Abra o arquivo",
    "Dê dois cliques em maquina-carrosseis-ultra-studio.html.",
    "Ele abre no Chrome, Edge ou Safari, sem instalar servidor.",
    "",
    "2. Conecte o Claude, se quiser",
    "No editor, abra TEMPLATES & IA.",
    "Aba Claude API: cole a chave sk-ant-..., escolha o modelo e clique em Testar conexão.",
    "A chave fica só neste navegador.",
    "Aba Claude Chat / Code: clique em Copiar prompt, cole no Claude e traga a resposta JSON para Montar carrossel.",
    "Sem chave, o botão Produzir usa o motor local da Máquina.",
    "",
    "3. Exporte",
    "Exportar baixa o slide em PNG, o carrossel em ZIP ou o vídeo em WebM.",
    "Salvar guarda o projeto neste navegador.",
    "",
    "As fotos da galeria embutida só aparecem se esta pasta continuar junto da pasta assets do Ultra Studio.",
    "Os templates e a exportação funcionam mesmo sem essas fotos.",
    "",
  ].join("\n")
)

const bytes = fs.statSync(outFile).size
console.log("HTML portátil: " + outFile + " (" + bytes + " bytes)")
