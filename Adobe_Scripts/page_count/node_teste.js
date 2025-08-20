const winax = require('winax');
const fs = require('fs');

// Ler o caminho do arquivo temporário
const caminhoDoArquivo = "C:/Users/douglas/Documents/Adobe Scripts/temp_caminho.txt";
const caminhoTempPage = "C:/Users/douglas/Documents/Adobe Scripts/temp_page_count.txt"
let caminhoPDF;
try {
  // Lê o arquivo como UTF-8
  caminhoPDF = fs.readFileSync(caminhoDoArquivo, 'utf8').trim(); // Remove espaços extras
  console.log("Caminho do PDF lido:", caminhoPDF);
} catch (error) {
  console.error("Erro ao ler o arquivo de caminho:", error);
  process.exit(1);
}

// Função para obter número de páginas (mantida)
function obterNumeroPaginas(caminhoPDF) {
  try {
    const AcrobatApp = new winax.Object('AcroExch.App');
    const AVDoc = new winax.Object('AcroExch.AVDoc');

    if (AVDoc.Open(caminhoPDF, "")) {
      const PDDoc = AVDoc.GetPDDoc();
      const numPaginas = PDDoc.GetNumPages();
      AVDoc.Close(true);
      AcrobatApp.Exit();
      return numPaginas;
    } else {
      throw new Error('Erro ao abrir o PDF');
    }
  } catch (error) {
    console.error('Erro ao acessar o Adobe Acrobat via ActiveX:', error);
    return -1; // Retorna um valor de erro
  }
}

// Obter o número de páginas
const numPaginas = obterNumeroPaginas(caminhoPDF);
function salvarNumPage (numPaginas){
  fs.writeFile(caminhoTempPage, String(numPaginas), (err)=>{
    if (err) throw err;
    console.log(`atualizado: ${caminhoTempPage}
    conteudo: ${numPaginas}`)
})
}
salvarNumPage(numPaginas)
console.log(`Número de páginas: ${numPaginas}`);
