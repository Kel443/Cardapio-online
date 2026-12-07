// ============================================================
//  Acarajé do Eder - Script do Cardápio Interativo
// ============================================================

let temMesa = null; // 'sim' | 'nao' | null

/**
 * Formata um número como moeda brasileira (R$ 0,00).
 * @param {number} valor
 * @returns {string}
 */
function formatarReais(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

/**
 * Coleta todos os itens com quantidade maior que zero.
 * @returns {{ itens: Array<{nome: string, qtd: number, subtotal: number}>, total: number }}
 */
function coletarItensSelecionados() {
  const cards = document.querySelectorAll('.item-card');
  const itens = [];
  let total = 0;

  cards.forEach(card => {
    const nome = card.querySelector('.item-info h3').textContent.trim();
    const qtd = parseInt(card.querySelector('.qtd').textContent, 10) || 0;
    const preco = parseFloat(card.querySelector('.item-subtotal').dataset.preco) || 0;

    if (qtd > 0) {
      const subtotal = preco * qtd;
      total += subtotal;
      itens.push({ nome, qtd, subtotal });
    }
  });

  return { itens, total };
}

/**
 * Retorna os dados atuais de atendimento e mesa selecionados.
 * @returns {{ tipoEntrega: string, temMesa: string|null, numeroMesa: string }}
 */
function obterDetalhesAtendimento() {
  const radioSelecionado = document.querySelector('input[name="tipo_entrega"]:checked');
  const tipoEntrega = radioSelecionado ? radioSelecionado.value : '';
  const inputMesa = document.getElementById('numero-mesa');
  const numeroMesa = inputMesa ? inputMesa.value.trim() : '';

  return { tipoEntrega, temMesa, numeroMesa };
}

/**
 * Altera a quantidade de um item e atualiza tudo na tela.
 * @param {HTMLElement} btn  - Botão clicado (+ ou -)
 * @param {number}      diff - +1 para adicionar, -1 para remover
 */
function alterarQtd(btn, diff) {
  const card = btn.closest('.item-card');
  const qtdEl = card.querySelector('.qtd');
  const subtotalEl = card.querySelector('.item-subtotal');
  const preco = parseFloat(subtotalEl.dataset.preco) || 0;

  let qtd = (parseInt(qtdEl.textContent, 10) || 0) + diff;
  if (qtd < 0) qtd = 0;

  qtdEl.textContent = qtd;
  subtotalEl.textContent = formatarReais(preco * qtd);
  card.classList.toggle('selecionado', qtd > 0);

  atualizarResumo();
}

/**
 * Atualiza a exibição da seção de mesa conforme o tipo de atendimento.
 */
function atualizarVisibilidadeMesa() {
  const { tipoEntrega } = obterDetalhesAtendimento();
  const secaoMesa = document.getElementById('secao-mesa');
  const isLocal = tipoEntrega === 'Consumir no local';

  secaoMesa.hidden = !isLocal;

  if (!isLocal) {
    definirEstadoMesa(null, false);
  }

  atualizarResumo();
}

/**
 * Define se o cliente possui mesa ou não e controla o campo da numeração.
 * @param {'sim'|'nao'|null} escolha
 * @param {boolean} focarCampo
 */
function definirEstadoMesa(escolha, focarCampo = true) {
  temMesa = escolha;

  const btnSim = document.getElementById('btn-mesa-sim');
  const btnNao = document.getElementById('btn-mesa-nao');
  const campoMesa = document.getElementById('campo-numero-mesa');
  const inputMesa = document.getElementById('numero-mesa');

  btnSim.classList.toggle('ativo', escolha === 'sim');
  btnSim.setAttribute('aria-pressed', String(escolha === 'sim'));

  btnNao.classList.toggle('ativo', escolha === 'nao');
  btnNao.setAttribute('aria-pressed', String(escolha === 'nao'));

  const mostrarNumero = escolha === 'sim';
  campoMesa.hidden = !mostrarNumero;

  if (mostrarNumero && focarCampo) {
    inputMesa.focus();
  } else if (!mostrarNumero) {
    inputMesa.value = '';
  }

  atualizarResumo();
}

/**
 * Recalcula o resumo do pedido, atendimento e total na tela.
 */
function atualizarResumo() {
  const { itens, total } = coletarItensSelecionados();
  const resumoItens = document.getElementById('resumo-itens');
  const resumoAtendimento = document.getElementById('resumo-atendimento');
  const totalEl = document.getElementById('total-geral');

  if (itens.length === 0) {
    resumoItens.innerHTML = '<p class="resumo-vazio">Nenhum item selecionado ainda...</p>';
  } else {
    resumoItens.innerHTML = itens
      .map(
        item => `
        <div class="resumo-linha">
          <span>${item.qtd}× ${item.nome}</span>
          <span>${formatarReais(item.subtotal)}</span>
        </div>`
      )
      .join('');
  }

  const { tipoEntrega, numeroMesa } = obterDetalhesAtendimento();
  if (itens.length > 0 && tipoEntrega) {
    let textoAtendimento = `Atendimento: ${tipoEntrega}`;
    if (tipoEntrega === 'Consumir no local') {
      if (temMesa === 'sim') {
        textoAtendimento += numeroMesa
          ? ` · Mesa Nº ${numeroMesa} (entrega pelo garçom)`
          : ' · Com mesa (informe o número abaixo)';
      } else if (temMesa === 'nao') {
        textoAtendimento += ' · Sem mesa';
      }
    }
    resumoAtendimento.textContent = textoAtendimento;
    resumoAtendimento.hidden = false;
  } else {
    resumoAtendimento.hidden = true;
    resumoAtendimento.textContent = '';
  }

  totalEl.textContent = formatarReais(total);
}

/**
 * Valida os dados, monta a mensagem e abre o WhatsApp para enviar o pedido.
 */
function enviarPedido() {
  const { itens, total } = coletarItensSelecionados();
  if (itens.length === 0) {
    alert('Selecione pelo menos um item antes de enviar o pedido!');
    return;
  }

  const nomeInput = document.getElementById('nome');
  const nome = nomeInput.value.trim();
  const obs = document.getElementById('obs').value.trim();

  if (!nome) {
    alert('Por favor, informe seu nome.');
    nomeInput.focus();
    return;
  }

  const { tipoEntrega, numeroMesa } = obterDetalhesAtendimento();
  if (!tipoEntrega) {
    alert('Por favor, selecione como deseja receber o pedido.');
    return;
  }

  if (tipoEntrega === 'Consumir no local') {
    if (temMesa === null) {
      alert('Por favor, informe se você está em uma mesa (Sim ou Não).');
      document.getElementById('btn-mesa-sim').focus();
      return;
    }

    if (temMesa === 'sim') {
      const mesaInt = parseInt(numeroMesa, 10);
      if (!numeroMesa || Number.isNaN(mesaInt) || mesaInt <= 0) {
        alert('Por favor, informe a numeração da mesa para o garçom entregar o pedido.');
        document.getElementById('numero-mesa').focus();
        return;
      }
    }
  }

  // --- Monta mensagem ---
  const data = new Date();
  const hora = data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const listaItens = itens
    .map(item => `  • ${item.qtd}× ${item.nome} — ${formatarReais(item.subtotal)}`)
    .join('\n');

  let msg = `*PEDIDO - Acarajé do Eder*\n`;
  msg += `Horário: ${hora}\n\n`;
  msg += `*Cliente:* ${nome}\n`;
  msg += `*Atendimento:* ${tipoEntrega}\n`;

  if (tipoEntrega === 'Consumir no local') {
    if (temMesa === 'sim') {
      msg += `*Mesa:* Nº ${parseInt(numeroMesa, 10)} (Entregar na mesa)\n`;
    } else {
      msg += `*Mesa:* Sem mesa\n`;
    }
  }

  msg += `\n*Itens do Pedido:*\n`;
  msg += listaItens;
  msg += `\n\n*Total: ${formatarReais(total)}*`;

  if (obs) {
    msg += `\n\n*Observações:* ${obs}`;
  }

  msg += `\n\n_Pedido feito pelo Cardápio Virtual_`;
  msg += `\n\n_Kel Designer_`;

  // --- Abre WhatsApp ---
  const numero = '557481398197'; // 55 (Brasil) + DDD + número sem traço/espaço
  const urlWhatsApp = `https://wa.me/${numero}?text=${encodeURIComponent(msg)}`;

  window.open(urlWhatsApp, '_blank');
}

/**
 * Inicializa os eventos da página quando o DOM estiver pronto.
 */
function inicializarCardapio() {
  const radiosEntrega = document.querySelectorAll('input[name="tipo_entrega"]');
  radiosEntrega.forEach(radio => {
    radio.addEventListener('change', atualizarVisibilidadeMesa);
  });

  const btnMesaSim = document.getElementById('btn-mesa-sim');
  const btnMesaNao = document.getElementById('btn-mesa-nao');
  const inputMesa = document.getElementById('numero-mesa');

  if (btnMesaSim) {
    btnMesaSim.addEventListener('click', () => definirEstadoMesa('sim'));
  }

  if (btnMesaNao) {
    btnMesaNao.addEventListener('click', () => definirEstadoMesa('nao'));
  }

  if (inputMesa) {
    inputMesa.addEventListener('input', atualizarResumo);
  }

  const elementoAno = document.getElementById('ano-atual');
  if (elementoAno) {
    elementoAno.textContent = new Date().getFullYear();
  }

  atualizarVisibilidadeMesa();
}

document.addEventListener('DOMContentLoaded', inicializarCardapio);
