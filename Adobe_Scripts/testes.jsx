#target illustrator;
#targetengine main;

function test() {
  var doc = app.activeDocument;
  // janela app
  var window = new Window("dialog", "Importar Links");



  var painel = window.painel
  painel = window.add('panel')
  painel.orentation = "column"
  painel.alignChildren = 'left'

  // Label e Botão para escolha do arquivo
  var escolherarquivo = painel.escolherarquivo;

  escolherarquivo = painel.add('group')
  escolherarquivo.labelcaminho = escolherarquivo.add('edittext', undefined, 'Caminho do arquivo selecionado...');
  escolherarquivo.labelcaminho.characters = 30
  escolherarquivo.btnEscolher = escolherarquivo.add('button', undefined, 'Escolher arquivo...')

  var labelcaminho = escolherarquivo.labelcaminho
  var btnEscolher = escolherarquivo.btnEscolher

  var arquivoSelecionado = null
  btnEscolher.onClick = function () {
    var arquivo = File.openDialog('Escolha o arquivo', '*.pdf');
    if (arquivo) {
      arquivoSelecionado = arquivo;
      labelcaminho.text = decodeURI(arquivo.fsName);

      // Chama o Node.js para obter o número de páginas
      var numPaginas = obterNumeroPaginas(arquivo.fsName);
      if (numPaginas !== -1) {
        numPaginas = numPaginas.toString()
        $.writeln("Número de páginas recebido: " + numPaginas); // Depuração
        grupoqtdLink.labelFinal.text = numPaginas.toString();
      } else {
        alert("Erro ao obter o número de páginas.");
      }
      // Função para chamar o Node.js e obter o número de páginas
      function obterNumeroPaginas(caminhoPDF) {
        var batFile = new File("C:/Users/douglas/Documents/Adobe Scripts/get_page_count.bat");
        var tempFile = new File("C:/Users/douglas/Documents/Adobe Scripts/temp_page_count.txt");
        var caminhoPDFselecionado = new File("C:/Users/douglas/Documents/Adobe Scripts/temp_caminho.txt");
        var caminhoArquivoSelecionado = decodeURI(arquivo.fsName)
        $.writeln('caminho: ' + caminhoArquivoSelecionado)

        caminhoPDFselecionado.open('w')
        caminhoPDFselecionado.encoding = 'UTF-8'
        caminhoPDFselecionado.writeln('\uFEFF' + caminhoArquivoSelecionado); // Para validar a execução
        caminhoPDFselecionado.close()

        caminhoPDFselecionado.open('r')
        var copiaCaminhoPDF = caminhoPDFselecionado.read()
        caminhoPDFselecionado.close()
        // Criar arquivo .bat
        batFile.open("w");
        batFile.writeln('@echo off');
        batFile.writeln('chcp 65001 > nul'); // Configura o encoding para UTF-8
        batFile.writeln('node "C:/Users/douglas/Documents/Adobe Scripts/node_teste.js" "' + copiaCaminhoPDF + '" > "' + tempFile.fsName + '"');
        // batFile.writeln('pause'); //codigo para depurar Node quando necessario
        batFile.close();

        // Executar o .bat
        var result = batFile.execute();
        if (result) {
          $.sleep(500); // Dá um tempo para o Node.js concluir a execução
          $.writeln(tempFile.exists)
          if (tempFile.exists) {
            tempFile.open("r");
            var pageCount = tempFile.read();
            $.writeln('numero de paginas: ' + pageCount)
            // tempFile.close();
            // tempFile.remove(); // Limpa o arquivo temporário
            return parseInt(pageCount, 10); // Retorna o número de páginas como inteiro
          }
        }
        return -1; // Retorna -1 em caso de falha
      }
    }
  };

  // Label nome do arquivo e Botões copiar caminho e copiar nome
  var copiaecola = painel.copiaecola
  copiaecola = painel.add('group')

  copiaecola.labelnomearquivo = copiaecola.add('edittext { properties : {readonly : true}, justify : "left" }');
  copiaecola.labelnomearquivo.characters = 30
  var btnCopiarNome = copiaecola.add('Button', undefined, 'Copiar nome')
  var btnCopiarCaminho = copiaecola.add('Button', undefined, 'Copiar caminho')
  btnCopiarNome, btnCopiarCaminho

  var labelNomeArquivo = copiaecola.labelnomearquivo

  // Função para copiar o nome do arquivo
  btnCopiarNome.onClick = function CopiarNome() {
    if (labelNomeArquivo.text !== "") {
      copiarParaClipboard(labelNomeArquivo.text);
      // alert("Nome do arquivo copiado!");
    } else {
      alert("Nenhum arquivo selecionado.");
    }
  };

  // Função para copiar o caminho do arquivo
  btnCopiarCaminho.onClick = function CopiarCaminho() {
    if (labelcaminho.text !== "Caminho do arquivo selecionado...") {
      copiarParaClipboard(labelcaminho.text);
      // alert("Caminho do arquivo copiado!");
    } else {
      alert("Nenhum arquivo selecionado.");
    }
  };

  // Função para copiar texto para a área de transferência
  function copiarParaClipboard(texto) {
    // Salva o comando em um arquivo temporário .bat
    var batFile = new File("~/copy_to_clipboard.bat");
    batFile.open("w");
    batFile.writeln('@echo off');
    batFile.writeln('echo ' + texto + ' | clip');
    batFile.close();

    // Executa o arquivo .bat
    batFile.execute();
  }
  // 

  window.alignment = 'fill'

  var grupoqtdLink = window.grupoqtdLink
  grupoqtdLink = window.add('panel', undefined, 'Inserir páginas')
  grupoqtdLink.orientation = 'row'
  grupoqtdLink.labelInicio = grupoqtdLink.add('edittext', undefined, '1')
  grupoqtdLink.labelAte = grupoqtdLink.add('statictext', undefined, 'até')
  grupoqtdLink.labelFinal = grupoqtdLink.add('edittext', undefined, '1')

  grupoqtdLink.labelInicio.characters = 5
  grupoqtdLink.labelFinal.characters = 5
  //

  // Botão Inserir
  var grupoBtn = window.grupoBtn;
  grupoBtn = window.add("group");

  var btnInserir = grupoBtn.btnInserir
  btnInserir = grupoBtn.add(
    "button",
    undefined,
    "Inserir",
  );
  // 

  // Inserir Link+
  btnInserir.onClick = function InserirLink() {
    if (!arquivoSelecionado) {
      alert('Selecione um arquivo primeiro.');
      return;
    }

    // Extraindo valores das páginas
    var labelpgInicio = parseInt(grupoqtdLink.labelInicio.text, 10);
    var labelpgFinal = parseInt(grupoqtdLink.labelFinal.text, 10);

    // Verificando se os valores de páginas são números válidos
    if (isNaN(labelpgInicio) || isNaN(labelpgFinal) || labelpgInicio > labelpgFinal) {
      alert("Insira um intervalo válido de páginas.");
      return;
    }

    var paginasInseridas = 0
    for (var i = labelpgInicio; i <= labelpgFinal; i++) {

      app.preferences.setIntegerPreference("plugin/PDFImport/PageNumber", i);

      var newPlaced = doc.placedItems.add();

      newPlaced.file = arquivoSelecionado;

      newPlaced.left = i * newPlaced.width;
      paginasInseridas++

    }
    alert(paginasInseridas + ' paginas inseridas')
    window.close()
  }
  // -------------------

  window.show();

}

/*
// Inserir Link
btnInserir.onClick= function InserirLink(){
  if (!arquivoSelecionado) {
    alert('Selecione um arquivo primeiro.');
    return;
  }

  // Extraindo valores das páginas
  var labelpgInicio = parseInt(grupoqtdLink.labelInicio.text, 10);
  var labelpgFinal = parseInt(grupoqtdLink.labelFinal.text, 10);

  // Verificando se os valores de páginas são números válidos
  if (isNaN(labelpgInicio) || isNaN(labelpgFinal) || labelpgInicio > labelpgFinal) {
    alert("Insira um intervalo válido de páginas.");
    return;
  }

  var paginasInseridas=0
  for(var i=labelpgInicio; i <= labelpgFinal; i++){

    app.preferences.setIntegerPreference("plugin/PDFImport/PageNumber", i);

    var newPlaced = doc.placedItems.add();

    newPlaced.file = arquivoSelecionado;

    newPlaced.left = i * 720;
    paginasInseridas++

  }  
  alert(paginasInseridas+' paginas inseridas')
  window.close()

}
*/

test();
