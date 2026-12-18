"use strict";

let produtos = [];

const $ = (seletor) => document.querySelector(seletor);

function formatarMoeda(valorEmCentavos) {
  return (Number(valorEmCentavos || 0) / 100).toLocaleString(
    "pt-BR",
    {
      style: "currency",
      currency: "BRL"
    }
  );
}

function escaparHTML(valor) {
  return String(valor ?? "")
    .replaceAll("&", "&")
    .replaceAll("<", "<")
    .replaceAll(">", ">")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function mostrarMensagem(seletor, mensagem, erro = false) {
  const elemento = $(seletor);

  elemento.textContent = mensagem;
  elemento.classList.toggle("error", erro);
}

function obterTamanhos(valor) {
  if (Array.isArray(valor)) {
    return valor;
  }

  if (typeof valor === "string") {
    try {
      const convertido = JSON.parse(valor);

      if (Array.isArray(convertido)) {
        return convertido;
      }
    } catch {
      return valor
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }

  return [];
}

function converterParaCentavos(valor) {
  const numero = Number(String(valor).replace(",", "."));

  if (!Number.isFinite(numero) || numero < 0) {
    return null;
  }

  return Math.round(numero * 100);
}

function converterParaReais(valorEmCentavos) {
  return (Number(valorEmCentavos || 0) / 100).toFixed(2);
}

async function verificarAdministrador() {
  const {
    data: { user },
    error
  } = await window.supabaseClient.auth.getUser();

  if (error || !user) {
    mostrarLogin();
    return false;
  }

  const { data: perfil, error: erroPerfil } =
    await window.supabaseClient
      .from("perfis")
      .select("administrador")
      .eq("id", user.id)
      .maybeSingle();

  if (
    erroPerfil ||
    !perfil ||
    perfil.administrador !== true
  ) {
    await window.supabaseClient.auth.signOut();

    mostrarLogin();

    mostrarMensagem(
      "#loginMensagem",
      "Este usuário não possui permissão de administrador.",
      true
    );

    return false;
  }

  mostrarPainel();
  return true;
}

function mostrarLogin() {
  $("#loginArea").classList.remove("hidden");
  $("#painelArea").classList.add("hidden");
  $("#sair").classList.add("hidden");
}

function mostrarPainel() {
  $("#loginArea").classList.add("hidden");
  $("#painelArea").classList.remove("hidden");
  $("#sair").classList.remove("hidden");
}

async function fazerLogin(evento) {
  evento.preventDefault();

  const email = $("#loginEmail").value.trim();
  const senha = $("#loginSenha").value;

  mostrarMensagem("#loginMensagem", "Entrando...");

  const { error } =
    await window.supabaseClient.auth.signInWithPassword({
      email,
      password: senha
    });

  if (error) {
    mostrarMensagem(
      "#loginMensagem",
      "E-mail ou senha inválidos.",
      true
    );
    return;
  }

  $("#loginForm").reset();
  mostrarMensagem("#loginMensagem", "");

  const autorizado = await verificarAdministrador();

  if (autorizado) {
    await carregarProdutos();
  }
}

async function sair() {
  await window.supabaseClient.auth.signOut();
  mostrarLogin();
  limparFormulario();
}

async function carregarProdutos() {
  mostrarMensagem("#listaMensagem", "Carregando produtos...");

  const { data, error } =
    await window.supabaseClient
      .from("produtos")
      .select("*")
      .order("created_at", { ascending: false });

  if (error) {
    mostrarMensagem(
      "#listaMensagem",
      `Erro ao carregar produtos: ${error.message}`,
      true
    );
    return;
  }

  produtos = data || [];
  renderizarProdutos();
}

function renderizarProdutos() {
  const lista = $("#listaProdutos");

  if (!produtos.length) {
    lista.innerHTML = `
      <tr>
        <td colspan="6">
          Nenhum produto cadastrado.
        </td>
      </tr>
    `;

    mostrarMensagem("#listaMensagem", "");
    return;
  }

  lista.innerHTML = produtos
    .map((produto) => {
      const status = produto.ativo ? "Ativo" : "Oculto";

      return `
        <tr>
          <td>
            <img
              class="product-thumb"
              src="${escaparHTML(produto.imagem)}"
              alt=""
              onerror="this.src='https://placehold.co/100x100/eaf5fc/5e3d20?text=X'"
            />
          </td>

          <td>${escaparHTML(produto.nome)}</td>

          <td>${escaparHTML(produto.grupo)}</td>

          <td>${formatarMoeda(produto.preco)}</td>

          <td>${status}</td>

          <td>
            <div class="table-actions">
              <button
                class="edit-button"
                type="button"
                data-editar="${escaparHTML(produto.id)}"
              >
                Editar
              </button>

              <button
                class="delete-button"
                type="button"
                data-excluir="${escaparHTML(produto.id)}"
              >
                Excluir
              </button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");

  mostrarMensagem("#listaMensagem", "");
}

function preencherFormulario(produto) {
  $("#produtoId").value = produto.id;
  $("#nome").value = produto.nome || "";
  $("#grupo").value = produto.grupo || "menina";
  $("#categoria").value = produto.categoria || "";
  $("#tamanhos").value = obterTamanhos(produto.tamanhos).join(", ");
  $("#preco").value = converterParaReais(produto.preco);
  $("#precoAnterior").value = produto.precoAnterior
    ? converterParaReais(produto.precoAnterior)
    : "";
  $("#tag").value = produto.tag || "";
  $("#ativo").value = produto.ativo ? "true" : "false";
  $("#imagem").value = produto.imagem || "";

  $("#tituloFormulario").textContent = "Editar produto";
  $("#cancelarEdicao").classList.remove("hidden");

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

function limparFormulario() {
  $("#produtoForm").reset();
  $("#produtoId").value = "";
  $("#ativo").value = "true";
  $("#tituloFormulario").textContent = "Cadastrar produto";
  $("#cancelarEdicao").classList.add("hidden");
  mostrarMensagem("#produtoMensagem", "");
}

async function salvarProduto(evento) {
  evento.preventDefault();

  const preco = converterParaCentavos($("#preco").value);
  const precoAnterior = $("#precoAnterior").value
    ? converterParaCentavos($("#precoAnterior").value)
    : null;

  if (preco === null) {
    mostrarMensagem(
      "#produtoMensagem",
      "Informe um preço válido.",
      true
    );
    return;
  }

  if (
    $("#precoAnterior").value &&
    precoAnterior === null
  ) {
    mostrarMensagem(
      "#produtoMensagem",
      "O preço anterior é inválido.",
      true
    );
    return;
  }

  const tamanhos = $("#tamanhos").value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (!tamanhos.length) {
    mostrarMensagem(
      "#produtoMensagem",
      "Informe pelo menos um tamanho.",
      true
    );
    return;
  }

  const produto = {
    nome: $("#nome").value.trim(),
    grupo: $("#grupo").value,
    categoria: $("#categoria").value.trim(),
    tamanhos,
    preco,
    preco_anterior: precoAnterior,
    tag: $("#tag").value || null,
    imagem: $("#imagem").value.trim(),
    ativo: $("#ativo").value === "true"
  };

  const id = $("#produtoId").value;

  mostrarMensagem("#produtoMensagem", "Salvando...");

  let resultado;

  if (id) {
    resultado = await window.supabaseClient
      .from("produtos")
      .update(produto)
      .eq("id", id);
  } else {
    resultado = await window.supabaseClient
      .from("produtos")
      .insert(produto);
  }

  if (resultado.error) {
    mostrarMensagem(
      "#produtoMensagem",
      `Erro ao salvar: ${resultado.error.message}`,
      true
    );
    return;
  }

  mostrarMensagem(
    "#produtoMensagem",
    "Produto salvo com sucesso."
  );

  limparFormulario();
  await carregarProdutos();
}

async function excluirProduto(id) {
  const produto = produtos.find(
    (item) => String(item.id) === String(id)
  );

  if (!produto) {
    return;
  }

  const confirmou = window.confirm(
    `Deseja excluir "${produto.nome}"?`
  );

  if (!confirmou) {
    return;
  }

  const { error } = await window.supabaseClient
    .from("produtos")
    .delete()
    .eq("id", id);

  if (error) {
    mostrarMensagem(
      "#listaMensagem",
      `Erro ao excluir: ${error.message}`,
      true
    );
    return;
  }

  await carregarProdutos();
}

function configurarEventos() {
  $("#loginForm").addEventListener("submit", fazerLogin);
  $("#produtoForm").addEventListener("submit", salvarProduto);
  $("#sair").addEventListener("click", sair);
  $("#cancelarEdicao").addEventListener(
    "click",
    limparFormulario
  );

  $("#listaProdutos").addEventListener("click", (evento) => {
    const botaoEditar = evento.target.closest("[data-editar]");
    const botaoExcluir = evento.target.closest("[data-excluir]");

    if (botaoEditar) {
      const produto = produtos.find(
        (item) =>
          String(item.id) ===
          String(botaoEditar.dataset.editar)
      );

      if (produto) {
        preencherFormulario(produto);
      }
    }

    if (botaoExcluir) {
      excluirProduto(botaoExcluir.dataset.excluir);
    }
  });
}

async function iniciar() {
  configurarEventos();

  const autorizado = await verificarAdministrador();

  if (autorizado) {
    await carregarProdutos();
  }
}

document.addEventListener("DOMContentLoaded", iniciar);