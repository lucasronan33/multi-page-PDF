/*------------------------------VERIFICAÇÃO DE DEPENDENCIAS------------------------------------------------- */

const { execSync } = require('child_process');
const fs = require('fs');
const { PDFDocument } = require('pdf-lib');
const os = require('os')

// Função para verificar se o Node.js está instalado
function verificarNode() {
  try {
    const versaoNode = execSync('node -v', { stdio: 'pipe' }).toString().trim();
    console.log(`Node.js está instalado: versão ${versaoNode}`);
    return true;
  } catch (error) {
    console.error('Node.js não está instalado ou não está no PATH.');
    return false;
  }
}

// Função para verificar se uma biblioteca está instalada
function verificarBiblioteca(nomeBiblioteca) {
  try {
    require.resolve(nomeBiblioteca);
    console.log(`Biblioteca "${nomeBiblioteca}" está instalada.`);
    return true;
  } catch (error) {
    console.error(`Biblioteca "${nomeBiblioteca}" não está instalada.`);
    return false;
  }
}

// Função para instalar bibliotecas faltantes
function instalarBiblioteca(nomeBiblioteca) {
  try {
    console.log(`Instalando biblioteca "${nomeBiblioteca}"...`);
    execSync(`cd ${os.homedir()} npm install ${nomeBiblioteca}`, { stdio: 'inherit' });
    console.log(`Biblioteca "${nomeBiblioteca}" instalada com sucesso.`);
  } catch (error) {
    console.error(`Erro ao instalar a biblioteca "${nomeBiblioteca}".`, error);
    process.exit(1); // Finaliza o script em caso de erro na instalação
  }
}

// Lista de bibliotecas necessárias
const bibliotecasNecessarias = ['pdf-lib', 'fs'];

// Verifica Node.js
if (!verificarNode()) {
  console.error('Por favor, instale o Node.js para executar este script.');
  process.exit(1);
}

// Verifica as bibliotecas e instala as que estão faltando
bibliotecasNecessarias.forEach((biblioteca) => {
  if (!verificarBiblioteca(biblioteca)) {
    instalarBiblioteca(biblioteca);
  }
});

console.log('Todos os requisitos estão atendidos. Continuando a execução...');

/*--------------------------------------------------------------------------------------- */



/*-------------------------------CÓDIGO PRINCIPAL-----------------------------------------*/

// Obtendo o diretório inicial do usuário
const userHome = String(
  os.homedir().replace(/\\/g, '/') +
  '/OneDrive/Documentos/Adobe_Scripts/'
)

// Caminhos dos arquivos
const caminhoDoArquivo = userHome + "/temp_caminho.txt";
const caminhoTempPage = userHome + "/temp_page_count.txt";

let caminhoPDF;

try {
  // Lê o caminho do arquivo PDF a partir do arquivo temporário
  caminhoPDF = fs.readFileSync(caminhoDoArquivo, 'utf8').trim();
  console.log("Caminho do PDF lido:", caminhoPDF);
} catch (error) {
  console.error("Erro ao ler o arquivo de caminho:", error);
  process.exit(1);
}

// Função para obter o número de páginas usando pdf-lib
async function obterNumeroPaginas(caminhoPDF) {
  try {
    // Lê o PDF do sistema de arquivos
    const data = fs.readFileSync(caminhoPDF);
    const pdfDoc = await PDFDocument.load(data);

    // Retorna o número de páginas
    return pdfDoc.getPageCount();
  } catch (error) {
    console.error('Erro ao contar páginas do PDF:', error);
    return -1; // Retorna -1 em caso de erro
  }
}

// Função para salvar o número de páginas em um arquivo
function salvarNumPage(numPaginas) {
  fs.writeFile(caminhoTempPage, String(numPaginas), (err) => {
    if (err) throw err;
    console.log(`Atualizado: ${caminhoTempPage}\nConteúdo: ${numPaginas}`);
  });
}

// Fluxo principal
(async () => {
  const numPaginas = await obterNumeroPaginas(caminhoPDF);

  if (numPaginas === -1) {
    console.error("Erro ao processar o PDF. Verifique o arquivo.");
    process.exit(1);
  }

  salvarNumPage(numPaginas);
  console.log(`Número de páginas: ${numPaginas}`);
})();
