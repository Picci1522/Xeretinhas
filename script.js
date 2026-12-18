"use strict";

const PRODUTOS = [
  {
    id: 1,
    nome: "Vestido Floral Encantado",
    grupo: "menina",
    categoria: "Vestidos",
    tamanhos: ["2", "4", "6", "8"],
    preco: 8990,
    tag: "novo",
    imagem:
      "https://images.unsplash.com/photo-1596870230751-ebdfce98ec42?auto=format&fit=crop&w=700&q=85"
  },
  {
    id: 2,
    nome: "Conjunto Rosa Delicado",
    grupo: "menina",
    categoria: "Conjuntos",
    tamanhos: ["1", "2", "3", "4"],
    preco: 6990,
    precoAnterior: 8990,
    tag: "promo",
    imagem:
      "https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?auto=format&fit=crop&w=700&q=85"
  },
  {
    id: 3,
    nome: "Camiseta Básica Infantil",
    grupo: "menino",
    categoria: "Camisetas",
    tamanhos: ["4", "6", "8", "10"],
    preco: 3990,
    tag: "novo",
    imagem:
      "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=700&q=85"
  },
  {
    id: 4,
    nome: "Bermuda Confortável",
    grupo: "menino",
    categoria: "Bermudas",
    tamanhos: ["2", "4", "6", "8"],
    preco: 4590,
    tag: "",
    imagem:
      "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&w=700&q=85"
  },
  {
    id: 5,
    nome: "Body Meu Primeiro Abraço",
    grupo: "bebe",
    categoria: "Bodies",
    tamanhos: ["RN", "P", "M", "G"],
    preco: 3490,
    tag: "novo",
    imagem:
      "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=700&q=85"
  },
  {
    id: 6,
    nome: "Macacão Nuvem",
    grupo: "bebe",
    categoria: "Macacões",
    tamanhos: ["RN", "P", "M"],
    preco: 5990,
    precoAnterior: 7490,
    tag: "promo",
    imagem:
      "https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=700&q=85"
  },
  {
    id: 7,
    nome: "Saia Infantil Plissada",
    grupo: "menina",
    categoria: "Saias",
    tamanhos: ["4", "6", "8", "10"],
    preco: 5490,
    tag: "",
    imagem:
      "https://images.unsplash.com/photo-1591369822096-ffd140ec948f?auto=format&fit=crop&w=700&q=85"
  },
  {
    id: 8,
    nome: "Casaco Infantil Quentinho",
    grupo: "menino",
    categoria: "Casacos",
    tamanhos: ["4", "6", "8"],
    preco: 7990,
    precoAnterior: 9990,
    tag: "promo",
    imagem:
      "https://images.unsplash.com/photo-1519457431-44ccd64a579b?auto=format&fit=crop&w=700&q=85"
  }
];

const NOMES_FILTROS = {
  todos: "Todos os produtos",
  novo: "Lançamentos",
  promo: "Promoções",
  menina: "Menina",
  menino: "Menino",
  bebe: "Bebê"
};

const LABEL_GRUPO = {
  menina: "Menina",
  menino: "Menino",
  bebe: "Bebê"
};

const CHAVE_CARRINHO = "xeretinhas_carrinho";

let filtroAtual = "todos";
let termoBusca = "";
let tamanhoSelecionado = {};
let carrinho = carregarCarrinho();
let valorFrete = 0;

const $ = (seletor) => document.querySelector(seletor);

function formatarMoeda(valorEmCentavos) {
  return (valorEmCentavos / 100).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function escaparHTML(valor) {
  return String(valor)
    .replaceAll("&", "&")
    .replaceAll("<", "<")
    .replaceAll(">", ">")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function carregarCarrinho() {
  try {
    const carrinhoSalvo = localStorage.getItem(CHAVE_CARRINHO);

    return carrinhoSalvo ? JSON.parse(carrinhoSalvo) : [];
  } catch (erro) {
    console.warn("Não foi possível carregar o carrinho:", erro);
    return [];
  }
}

function salvarCarrinho() {
  localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(carrinho));
}

function encontrarProduto(id) {
  return PRODUTOS.find((produto) => produto.id === Number(id));
}

function obterProdutosFiltrados() {
  const termo = termoBusca.trim().toLowerCase();

  return PRODUTOS.filter((produto) => {
    const correspondeAoFiltro =
      filtroAtual === "todos" ||
      produto.grupo === filtroAtual ||
      produto.tag === filtroAtual;

    const textoProduto = [
      produto.nome,
      produto.categoria,
      LABEL_GRUPO[produto.grupo]
    ]
      .join(" ")
      .toLowerCase();

    const correspondeÀBusca =
      !termo || textoProduto.includes(termo);

    return correspondeAoFiltro && correspondeÀBusca;
  });
}

function renderizarProdutos() {
  const grade = $("#grade");
  const produtos = obterProdutosFiltrados();

  $("#tituloLista").textContent = NOMES_FILTROS[filtroAtual];

  $("#qtdLista").textContent =
    `${produtos.length} ${
      produtos.length === 1
        ? "produto encontrado"
        : "produtos encontrados"
    }`;

  if (!produtos.length) {
    grade.innerHTML = `
      <p class="empty-state">
        Nenhum produto encontrado. Tente outra busca ou categoria.
      </p>
    `;

    return;
  }

  grade.innerHTML = produtos
    .map((produto) => {
      const tamanhoAtual = tamanhoSelecionado[produto.id];

      const badge = produto.tag
        ? `
          <span class="badge ${produto.tag === "promo" ? "promo" : ""}">
            ${produto.tag === "promo" ? "Promoção" : "Novo"}
          </span>
        `
        : "";

      const precoAnterior = produto.precoAnterior
        ? `<del>${formatarMoeda(produto.precoAnterior)}</del>`
        : "";

      const tamanhos = produto.tamanhos
        .map(
          (tamanho) => `
            <button
              class="size-button ${
                tamanhoAtual === tamanho ? "selected" : ""
              }"
              type="button"
              data-size="${escaparHTML(tamanho)}"
              data-product-id="${produto.id}"
              aria-pressed="${tamanhoAtual === tamanho}"
            >
              ${escaparHTML(tamanho)}
            </button>
          `
        )
        .join("");

      return `
        <article class="product-card">
          <div class="product-image">
            ${badge}

            <img
              src="${escaparHTML(produto.imagem)}"
              alt="${escaparHTML(produto.nome)}"
              loading="lazy"
              onerror="this.src='https://placehold.co/700x700/eaf5fc/5e3d20?text=Xeretinhas'"
            >
          </div>

          <div class="product-body">
            <span class="product-category">
              ${escaparHTML(LABEL_GRUPO[produto.grupo])}
              ·
              ${escaparHTML(produto.categoria)}
            </span>

            <h3 class="product-name">
              ${escaparHTML(produto.nome)}
            </h3>

            <div class="product-price">
              ${precoAnterior}
              <strong>${formatarMoeda(produto.preco)}</strong>
            </div>

            <div class="product-sizes" aria-label="Escolha o tamanho">
              ${tamanhos}
            </div>

            <button
              class="add-button"
              type="button"
              data-add-product="${produto.id}"
            >
              Adicionar ao carrinho
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

function quantidadeTotalCarrinho() {
  return carrinho.reduce(
    (total, item) => total + item.quantidade,
    0
  );
}

function calcularSubtotal() {
  return carrinho.reduce((total, item) => {
    const produto = encontrarProduto(item.id);

    if (!produto) {
      return total;
    }

    return total + produto.preco * item.quantidade;
  }, 0);
}

function renderizarCarrinho() {
  const itens = $("#itens");
  const subtotal = calcularSubtotal();

  $("#contador").textContent = quantidadeTotalCarrinho();
  $("#subtotal").textContent = formatarMoeda(subtotal);
  $("#frete").textContent = formatarMoeda(valorFrete);
  $("#total").textContent = formatarMoeda(subtotal + valorFrete);

  if (!carrinho.length) {
    itens.innerHTML = `
      <div class="empty-cart">
        <p>Seu carrinho está vazio.</p>
        <small>Adicione alguns produtos para continuar.</small>
      </div>
    `;

    return;
  }

  itens.innerHTML = carrinho
    .map((item, index) => {
      const produto = encontrarProduto(item.id);

      if (!produto) {
        return "";
      }

      return `
        <div class="cart-item">
          <img
            src="${escaparHTML(produto.imagem)}"
            alt=""
            onerror="this.src='https://placehold.co/100x100/eaf5fc/5e3d20?text=X'"
          >

          <div class="cart-item-info">
            <strong>${escaparHTML(produto.nome)}</strong>

            <small>
              Tamanho: ${escaparHTML(item.tamanho)}
            </small>

            <strong class="cart-item-price">
              ${formatarMoeda(produto.preco * item.quantidade)}
            </strong>
          </div>

          <div class="cart-quantity">
            <button
              type="button"
              data-decrease="${index}"
              aria-label="Diminuir quantidade"
            >
              −
            </button>

            <span>${item.quantidade}</span>

            <button
              type="button"
              data-increase="${index}"
              aria-label="Aumentar quantidade"
            >
              +
            </button>
          </div>
        </div>
      `;
    })
    .join("");
}

function mostrarAviso(mensagem) {
  const toast = $("#toast");

  toast.textContent = mensagem;
  toast.classList.add("show");

  clearTimeout(mostrarAviso.timer);

  mostrarAviso.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

function abrirCarrinho() {
  $("#drawer").classList.add("open");
  $("#overlay").classList.add("open");
  $("#drawer").setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
}

function fecharCarrinho() {
  $("#drawer").classList.remove("open");
  $("#overlay").classList.remove("open");
  $("#drawer").setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
}

function adicionarAoCarrinho(id) {
  const produto = encontrarProduto(id);
  const tamanho = tamanhoSelecionado[id];

  if (!tamanho) {
    mostrarAviso("Escolha um tamanho antes de adicionar.");
    return;
  }

  const itemExistente = carrinho.find(
    (item) =>
      item.id === id &&
      item.tamanho === tamanho
  );

  if (itemExistente) {
    itemExistente.quantidade += 1;
  } else {
    carrinho.push({
      id,
      tamanho,
      quantidade: 1
    });
  }

  salvarCarrinho();
  renderizarCarrinho();

  mostrarAviso(`${produto.nome} foi adicionado ao carrinho.`);
}

function alterarQuantidade(index, variacao) {
  const item = carrinho[index];

  if (!item) {
    return;
  }

  item.quantidade += variacao;

  if (item.quantidade <= 0) {
    carrinho.splice(index, 1);
  }

  salvarCarrinho();
  renderizarCarrinho();
}

function formatarCEP(valor) {
  const numeros = valor.replace(/\D/g, "").slice(0, 8);

  if (numeros.length <= 5) {
    return numeros;
  }

  return `${numeros.slice(0, 5)}-${numeros.slice(5)}`;
}

function calcularFrete() {
  const campoCEP = $("#cep");
  const resultadoFrete = $("#resultadoFrete");
  const cep = campoCEP.value.replace(/\D/g, "");

  if (cep.length !== 8) {
    mostrarAviso("Digite um CEP válido.");
    campoCEP.focus();
    return;
  }

  /*
   * Valor demonstrativo.
   * Para uma loja real, substitua por uma API de frete.
   */
  valorFrete = 1990;

  resultadoFrete.textContent =
    "Frete calculado: prazo estimado de 5 a 10 dias úteis.";

  renderizarCarrinho();
  mostrarAviso("Frete calculado com sucesso.");
}

function finalizarCompra() {
  if (!carrinho.length) {
    mostrarAviso("Adicione pelo menos um produto ao carrinho.");
    return;
  }

  const numeroWhatsApp = "5549988082004";

  const linhasProdutos = carrinho
    .map((item) => {
      const produto = encontrarProduto(item.id);

      return [
        `• ${produto.nome}`,
        `  Tamanho: ${item.tamanho}`,
        `  Quantidade: ${item.quantidade}`,
        `  Valor: ${formatarMoeda(
          produto.preco * item.quantidade
        )}`
      ].join("\n");
    })
    .join("\n");

  const subtotal = calcularSubtotal();
  const total = subtotal + valorFrete;

  const mensagem = [
    "Olá! Quero fazer um pedido na Xeretinhas.",
    "",
    "Produtos:",
    linhasProdutos,
    "",
    `Subtotal: ${formatarMoeda(subtotal)}`,
    `Frete: ${formatarMoeda(valorFrete)}`,
    `Total: ${formatarMoeda(total)}`,
    "",
    "Gostaria de confirmar a disponibilidade e as formas de pagamento."
  ].join("\n");

  const url =
    `https://wa.me/${numeroWhatsApp}?text=` +
    encodeURIComponent(mensagem);

  window.open(url, "_blank", "noopener,noreferrer");
}

function limparCarrinho() {
  if (!carrinho.length) {
    mostrarAviso("O carrinho já está vazio.");
    return;
  }

  const confirmar = window.confirm(
    "Deseja realmente limpar todos os produtos do carrinho?"
  );

  if (!confirmar) {
    return;
  }

  carrinho = [];
  valorFrete = 0;

  $("#resultadoFrete").textContent =
    "Para retirada em Concórdia, fale conosco pelo WhatsApp.";

  salvarCarrinho();
  renderizarCarrinho();

  mostrarAviso("Carrinho limpo.");
}

/* Filtros */

$("#menuCategorias").addEventListener("click", (evento) => {
  const botao = evento.target.closest("[data-filter]");

  if (!botao) {
    return;
  }

  filtroAtual = botao.dataset.filter;

  document
    .querySelectorAll(".category-button")
    .forEach((item) => {
      item.classList.remove("active");
    });

  botao.classList.add("active");

  renderizarProdutos();
});

/* Busca */

$("#formBusca").addEventListener("submit", (evento) => {
  evento.preventDefault();
});

$("#busca").addEventListener("input", (evento) => {
  termoBusca = evento.target.value;
  renderizarProdutos();
});

/* Produtos */

$("#grade").addEventListener("click", (evento) => {
  const botaoTamanho = evento.target.closest("[data-size]");
  const botaoAdicionar = evento.target.closest("[data-add-product]");

  if (botaoTamanho) {
    const id = Number(botaoTamanho.dataset.productId);

    tamanhoSelecionado[id] = botaoTamanho.dataset.size;

    renderizarProdutos();
    return;
  }

  if (botaoAdicionar) {
    const id = Number(botaoAdicionar.dataset.addProduct);

    adicionarAoCarrinho(id);
  }
});

/* Carrinho */

$("#itens").addEventListener("click", (evento) => {
  const botaoDiminuir = evento.target.closest("[data-decrease]");
  const botaoAumentar = evento.target.closest("[data-increase]");

  if (botaoDiminuir) {
    alterarQuantidade(
      Number(botaoDiminuir.dataset.decrease),
      -1
    );
  }

  if (botaoAumentar) {
    alterarQuantidade(
      Number(botaoAumentar.dataset.increase),
      1
    );
  }
});

$("#abrirCarrinho").addEventListener("click", abrirCarrinho);
$("#fecharCarrinho").addEventListener("click", fecharCarrinho);
$("#overlay").addEventListener("click", fecharCarrinho);

$("#calcularFrete").addEventListener("click", calcularFrete);

$("#cep").addEventListener("input", (evento) => {
  evento.target.value = formatarCEP(evento.target.value);
});

$("#finalizarCompra").addEventListener(
  "click",
  finalizarCompra
);

$("#limparCarrinho").addEventListener(
  "click",
  limparCarrinho
);

document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape") {
    fecharCarrinho();
  }
});

/* Inicialização */

renderizarProdutos();
renderizarCarrinho();