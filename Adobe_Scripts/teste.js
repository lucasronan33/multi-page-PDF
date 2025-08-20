const clipboardy = require('clipboardy');
const fs = require('fs');

// Lê o conteúdo de um arquivo e copia para a área de transferência
function copiarParaClipboardDeArquivo(caminhoArquivo) {
    try {
        const texto = fs.readFileSync(caminhoArquivo, 'utf-8');
        clipboardy.writeSync(texto);
        console.log("Texto copiado para a área de transferência:", texto);
    } catch (error) {
        console.error("Erro ao ler o arquivo:", error.message);
    }
}

// Passar o caminho do arquivo como argumento
copiarParaClipboardDeArquivo('./temp_caminho.txt');
