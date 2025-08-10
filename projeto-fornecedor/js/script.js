$(document).ready(function () {
  let produtos = JSON.parse(sessionStorage.getItem("produtos") || "[]");
  let anexos = JSON.parse(sessionStorage.getItem("anexos") || "[]");

  const salvarMemoria = () => {
    sessionStorage.setItem("produtos", JSON.stringify(produtos));
    sessionStorage.setItem("anexos", JSON.stringify(anexos));
  };

  const atualizarListaProdutos = () => {
    const lista = $("#listaProdutos");
    lista.empty();
    produtos.forEach((p, i) => {
      lista.append(`
        <div class="produto-item" data-index="${i}">
          <button type="button" class="btn-remover-produto" title="Remover">
            <i class="bi bi-trash"></i>
          </button>
          <div class="produto-titulo">Produto - ${i + 1}</div>
          <div class="produto-linha">
            <div class="produto-icone">
              <i class="bi bi-box-seam"></i>
            </div>
            <div class="produto-row">
              <div>
                <label>Descrição *</label>
                <input type="text" class="descricao form-control" value="${p.descricao}" required>
              </div>
              <div>
                <label>Unidade *</label>
                <select class="unidade form-control" required>
                  <option value="">Selecione</option>
                  <option value="un" ${p.unidade === "un" ? "selected" : ""}>Unidade</option>
                  <option value="cx" ${p.unidade === "cx" ? "selected" : ""}>Caixa</option>
                </select>
              </div>
              <div>
                <label>Quantidade *</label>
                <input type="number" class="quantidade form-control" min="0" step="1" value="${p.quantidade}" required>
              </div>
              <div>
                <label>Valor Unitário *</label>
                <input type="number" class="valorUnitario form-control" min="0" step="0.01" value="${p.valorUnitario}" required>
              </div>
              <div>
                <label>Valor Total *</label>
                <input type="number" class="valorTotal form-control" value="${p.valorTotal}" readonly>
              </div>
            </div>
          </div>
        </div>
      `);
    });
  };

  const atualizarTabelaAnexos = () => {
    const tbody = $("#tabelaAnexos tbody");
    tbody.empty();
    anexos.forEach((a, i) => {
      tbody.append(`
        <tr>
          <td>${a.nome}</td>
          <td class="text-center">
            <button type="button" class="btn btn-sm btn-info btn-visualizar-anexo" data-index="${i}">
              <i class="bi bi-eye"></i>
            </button>
            <button type="button" class="btn btn-sm btn-danger btn-excluir-anexo" data-index="${i}">
              <i class="bi bi-trash"></i>
            </button>
          </td>
        </tr>
      `);
    });
  };

  $("#btnAdicionarProduto").on("click", () => {
    produtos.push({
      descricao: "",
      unidade: "",
      quantidade: 0,
      valorUnitario: 0,
      valorTotal: 0
    });
    salvarMemoria();
    atualizarListaProdutos();
  });

  $("#listaProdutos").on("input", ".quantidade, .valorUnitario", function () {
    const item = $(this).closest(".produto-item");
    const index = item.data("index");
    const quantidade = parseFloat(item.find(".quantidade").val()) || 0;
    const valorUnitario = parseFloat(item.find(".valorUnitario").val()) || 0;
    const total = quantidade * valorUnitario;
    item.find(".valorTotal").val(total.toFixed(2));
    produtos[index].quantidade = quantidade;
    produtos[index].valorUnitario = valorUnitario;
    produtos[index].valorTotal = total;
    salvarMemoria();
  });

  $("#listaProdutos").on("input", ".descricao, .unidade", function () {
    const item = $(this).closest(".produto-item");
    const index = item.data("index");
    produtos[index].descricao = item.find(".descricao").val();
    produtos[index].unidade = item.find(".unidade").val();
    salvarMemoria();
  });

  $("#listaProdutos").on("click", ".btn-remover-produto", function () {
    const index = $(this).closest(".produto-item").data("index");
    produtos.splice(index, 1);
    salvarMemoria();
    atualizarListaProdutos();
  });

  $("#btnIncluirAnexo").on("click", () => $("#inputAnexo").click());

  $("#inputAnexo").on("change", function (e) {
    const files = e.target.files;
    if (!files.length) return;
    let arquivosLidos = 0;
    for (let file of files) {
      const reader = new FileReader();
      reader.onload = function (event) {
        anexos.push({
          nome: file.name,
          tipo: file.type,
          conteudo: event.target.result
        });
        arquivosLidos++;
        if (arquivosLidos === files.length) {
          salvarMemoria();
          atualizarTabelaAnexos();
        }
      };
      reader.readAsDataURL(file);
    }
    $(this).val("");
  });

  $("#tabelaAnexos").on("click", ".btn-excluir-anexo", function () {
    const idx = $(this).data("index");
    anexos.splice(idx, 1);
    salvarMemoria();
    atualizarTabelaAnexos();
  });

  $("#tabelaAnexos").on("click", ".btn-visualizar-anexo", function () {
    const idx = $(this).data("index");
    const anexo = anexos[idx];
    if (!anexo) return alert("Arquivo não encontrado.");
    const link = document.createElement("a");
    link.href = anexo.conteudo;
    link.download = anexo.nome;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });

  $("#cep").on("blur", function () {
    const cep = $(this).val().replace(/\D/g, "");
    if (cep.length !== 8) return;
    $.getJSON(`https://viacep.com.br/ws/${cep}/json/`, function (dados) {
      if (!dados.erro) {
        $("#endereco").val(dados.logradouro);
        $("#bairro").val(dados.bairro);
        $("#cidade").val(dados.localidade);
        $("#estado").val(dados.uf);
      } else {
        alert("CEP não encontrado!");
      }
    });
  });

  const validarFormulario = () => {
    const obrigatorios = [
      "#razaoSocial", "#nomeFantasia", "#cnpj", "#cep",
      "#endereco", "#nomeContato", "#telefone", "#email"
    ];
    for (let sel of obrigatorios) {
      if (!$(sel).val().trim()) {
        alert(`O campo "${$(sel).prev("label").text()}" é obrigatório.`);
        $(sel).focus();
        return false;
      }
    }
    if (produtos.length < 1) {
      alert("Adicione pelo menos um produto.");
      return false;
    }
    if (anexos.length < 1) {
      alert("Adicione pelo menos um anexo.");
      return false;
    }
    return true;
  };

  $("#formFornecedor").on("submit", function (e) {
    e.preventDefault();
    if (!validarFormulario()) return;
    $("#modalLoading").modal("show");
    const dados = {
      razaoSocial: $("#razaoSocial").val().trim(),
      nomeFantasia: $("#nomeFantasia").val().trim(),
      cnpj: $("#cnpj").val().trim(),
      cep: $("#cep").val().trim(),
      endereco: $("#endereco").val().trim(),
      numero: $("#numero").val().trim(),
      complemento: $("#complemento").val().trim(),
      bairro: $("#bairro").val().trim(),
      cidade: $("#cidade").val().trim(),
      estado: $("#estado").val().trim(),
      inscricaoEstadual: $("#inscricaoEstadual").val().trim(),
      inscricaoMunicipal: $("#inscricaoMunicipal").val().trim(),
      nomeContato: $("#nomeContato").val().trim(),
      telefone: $("#telefone").val().trim(),
      email: $("#email").val().trim(),
      produtos: produtos,
      anexos: anexos
    };
    setTimeout(() => {
      $("#modalLoading").modal("hide");
      const blob = new Blob([JSON.stringify(dados, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "fornecedor.json";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      alert("Fornecedor salvo com sucesso!");
    }, 2000);
  });

  atualizarListaProdutos();
  atualizarTabelaAnexos();
});
  