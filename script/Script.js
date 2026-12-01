// ============================================================
//  Acarajé do Eder - Script do Cardápio Interativo
// ============================================================

/**
 * Altera a quantidade de um item e atualiza tudo na tela.
 * @param {HTMLElement} btn  - Botão clicado (+ ou -)
 * @param {number}      diff - +1 para adicionar, -1 para remover
 */
function alterarQtd(btn, diff) {
  const card = btn.closest('.item-card');
  const qtdEl = card.querySelector('.qtd');
  const subtotalEl = card.querySelector('.item-subtotal');
  const preco = parseFloat(subtotalEl.dataset.preco);

  let qtd = parseInt(qtdEl.textContent) + diff;
  if (qtd < 0) qtd = 0;

  qtdEl.textContent = qtd;
  subtotalEl.textContent = formatarReais(preco * qtd);

  atualizarResumo();
}

/**
 * Coleta todos os itens selecionados e recalcula o resumo e total.
 */
function atualizarResumo() {
  const cards = document.querySelectorAll('.item-card');
  const resumoItens = document.getElementById('resumo-itens');
  const totalEl = document.getElementById('total-geral');

  let total = 0;
  let linhas = '';

  cards.forEach(card => {
    const nome = card.querySelector('.item-info h3').textContent;
    const qtd = parseInt(card.querySelector('.qtd').textContent);
    const preco = parseFloat(card.querySelector('.item-subtotal').dataset.preco);

    if (qtd > 0) {
      const sub = preco * qtd;
      total += sub;
      linhas += `
        <div class="resumo-linha">
          <span>${qtd}× ${nome}</span>
          <span>${formatarReais(sub)}</span>
        </div>`;
    }
  });

  resumoItens.innerHTML = linhas || '<p class="resumo-vazio">Nenhum item selecionado ainda...</p>';
  totalEl.textContent = formatarReais(total);
}

/**
 * Formata um número como moeda brasileira (R$ 0,00).
 */
function formatarReais(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

/**
 * Monta a mensagem e abre o WhatsApp para enviar o pedido.
 */
function enviarPedido() {
  // --- Validações ---
  const nome = document.getElementById('nome').value.trim();
  const telefone = document.getElementById('telefone').value.trim();
  const endereco = document.getElementById('endereco').value.trim();
  const obs = document.getElementById('obs').value.trim();

  if (!nome) {
    alert('Por favor, informe seu nome.');
    document.getElementById('nome').focus();
    return;
  }

  if (!telefone) {
    alert('Por favor, informe seu telefone ou WhatsApp.');
    document.getElementById('telefone').focus();
    return;
  }

  // --- Coleta itens ---
  const cards = document.querySelectorAll('.item-card');
  let itens = [];
  let total = 0;

  cards.forEach(card => {
    const nome_item = card.querySelector('.item-info h3').textContent;
    const qtd = parseInt(card.querySelector('.qtd').textContent);
    const preco = parseFloat(card.querySelector('.item-subtotal').dataset.preco);

    if (qtd > 0) {
      const sub = preco * qtd;
      total += sub;
      itens.push(`  • ${qtd}× ${nome_item} — ${formatarReais(sub)}`);
    }
  });

  if (itens.length === 0) {
    alert('Selecione pelo menos um item antes de enviar o pedido! 🦐');
    return;
  }

  // --- Monta mensagem ---
  const data = new Date();
  const hora = data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  let msg = `🦐 *PEDIDO - Acarajé do Eder* 🦐\n`;
  msg += `📅 ${hora}\n\n`;
  msg += `👤 *Cliente:* ${nome}\n`;
  msg += `📞 *Telefone:* ${telefone}\n`;

  if (endereco) {
    msg += `📍 *Endereço:* ${endereco}\n`;
  } else {
    msg += `📍 *Retirada no local*\n`;
  }

  msg += `\n🛒 *Itens do Pedido:*\n`;
  msg += itens.join('\n');
  msg += `\n\n💰 *Total: ${formatarReais(total)}*`;

  if (obs) {
    msg += `\n\n📝 *Observações:* ${obs}`;
  }

  msg += `\n\n_Pedido feito pelo Cardápio Virtual_ 🌐`;

  // --- Abre WhatsApp ---
  const numero = '5574988441066'; // 55 (Brasil) + DDD + número sem traço/espaço
  const urlWhatsApp = `https://wa.me/${numero}?text=${encodeURIComponent(msg)}`;

  window.open(urlWhatsApp, '_blank');
}
