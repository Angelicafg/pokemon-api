// script.js – Histórico + navegação apenas dentro do histórico

const inputNome = document.getElementById('inputNome');
const btnBuscar = document.getElementById('btnBuscar');
const foto = document.getElementById('foto');
const nomeEl = document.getElementById('nome');
const pesoEl = document.getElementById('peso');
const idEl = document.getElementById('idPokemon');
const mensagemEl = document.getElementById('mensagem');

const btnAnterior = document.getElementById('btnAnterior');
const btnProximo = document.getElementById('btnProximo');
const btnLimpar = document.getElementById('btnLimpar');
const historyListEl = document.getElementById('historyList');

let historico = []; // array de objetos Pokémon (data)
let posicao = -1;    // índice atual no histórico

function limparExibicao() {
  foto.src = '';
  nomeEl.textContent = '—';
  pesoEl.textContent = '—';
  idEl.textContent = '—';
  mensagemEl.textContent = '';
}

function atualizarControles() {
  btnAnterior.disabled = posicao <= 0;
  btnProximo.disabled = posicao >= historico.length - 1 || posicao === -1;
}

function atualizarHistoryUI() {
  historyListEl.innerHTML = '';
  historico.forEach((p, idx) => {
    const item = document.createElement('div');
    item.className = 'pokemon-item';
    item.innerHTML = `
      <div style="display:flex;align-items:center">
        <img src="${p.sprites.front_default || ''}" alt="${p.name}" />
        <span>#${p.id} ${p.name.toUpperCase()}</span>
      </div>
      <div style="color:var(--muted)">${(p.weight/10).toFixed(1)}kg</div>
    `;
    item.addEventListener('click', () => {
      posicao = idx;
      exibirPokemon(historico[posicao]);
      atualizarControles();
    });
    historyListEl.appendChild(item);
  });
}

function exibirPokemon(data) {
  foto.src = data.sprites.front_default || '';
  nomeEl.textContent = data.name.toUpperCase();
  pesoEl.textContent = data.weight ? (data.weight / 10) : '—';
  idEl.textContent = data.id || '—';
  mensagemEl.textContent = '';
}

async function buscarPokemon(nome) {
  try {
    if (!nome) {
      mensagemEl.textContent = 'Digite o nome de um Pokémon.';
      return;
    }
    mensagemEl.textContent = 'Buscando...';
    const nomeTratado = nome.trim().toLowerCase();
    const url = `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(nomeTratado)}`;

    const res = await fetch(url);
    if (!res.ok) {
      limparExibicao();
      mensagemEl.textContent = 'Pokémon não encontrado.';
      return;
    }

    const data = await res.json();

    // evitar duplicatas consecutivas
    if (historico.length === 0 || historico[historico.length-1].id !== data.id) {
      historico.push(data);
      posicao = historico.length - 1;
    } else {
      // se for o mesmo do final, apenas atualiza a posição para o final
      posicao = historico.length - 1;
    }

    exibirPokemon(data);
    atualizarControles();
    atualizarHistoryUI();
  } catch (err) {
    console.error('Erro:', err);
    mensagemEl.textContent = 'Erro ao buscar Pokémon.';
  }
}

// Navegação pelo histórico somente (não busca por id direto)
btnAnterior.addEventListener('click', () => {
  if (posicao > 0) {
    posicao -= 1;
    exibirPokemon(historico[posicao]);
    atualizarControles();
  } else {
    mensagemEl.textContent = 'Nenhum Pokémon anterior no histórico.';
  }
});

btnProximo.addEventListener('click', () => {
  if (posicao < historico.length - 1) {
    posicao += 1;
    exibirPokemon(historico[posicao]);
    atualizarControles();
  } else {
    mensagemEl.textContent = 'Nenhum Pokémon adiante no histórico.';
  }
});

// Limpar histórico
btnLimpar.addEventListener('click', () => {
  historico = [];
  posicao = -1;
  limparExibicao();
  atualizarControles();
  atualizarHistoryUI();
  mensagemEl.textContent = 'Histórico limpo.';
});

// Eventos do input
btnBuscar.addEventListener('click', () => buscarPokemon(inputNome.value));
inputNome.addEventListener('keydown', (e) => { if (e.key === 'Enter') buscarPokemon(inputNome.value); });

// Carrega um Pokémon padrão (pikachu) e adiciona ao histórico
document.addEventListener('DOMContentLoaded', async () => {
  await buscarPokemon('pikachu');
});
