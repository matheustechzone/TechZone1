// checkout.js
const STORAGE_KEY = 'techzone_cart';

function loadCart(){ return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
function saveCart(cart){ localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); renderCart(); }

/* renderiza carrinho */
function renderCart(){
  const container = document.getElementById('cart-list');
  const totalEl = document.getElementById('cart-total');
  const cart = loadCart();
  container.innerHTML = '';
  let total = 0;

  if(cart.length === 0){
    container.innerHTML = '<p>Seu carrinho está vazio.</p>';
    totalEl.textContent = formatCurrency(0);
    return;
  }

  cart.forEach((item, idx)=>{
    const subtotal = Number(item.price) * Number(item.quantity || 0);
    total += subtotal;

    const div = document.createElement('div');
    div.className = 'checkout-item';
    div.innerHTML = `
      <img src="${item.image || 'https://via.placeholder.com/150'}" alt="${item.name}">
      <div class="item-info">
        <div><strong>${item.name}</strong></div>
        <div class="preco">${formatCurrency(Number(item.price))}</div>
        <div>Subtotal: ${formatCurrency(subtotal)}</div>
      </div>
      <div class="item-actions">
        <input type="number" min="1" value="${item.quantity}" style="width:68px" onchange="updateQuantity(${idx}, this.value)">
        <div><button class="remove-btn" onclick="removeItem(${idx})">Remover</button></div>
      </div>
    `;
    container.appendChild(div);
  });

  totalEl.textContent = formatCurrency(total);
}

/* ações */
function updateQuantity(index, value){
  const cart = loadCart();
  cart[index].quantity = Math.max(1, parseInt(value) || 1);
  saveCart(cart);
}
function removeItem(index){
  const cart = loadCart();
  cart.splice(index,1);
  saveCart(cart);
}

/* finalizar: abre WhatsApp com mensagem com detalhes do pedido */
document.getElementById('finalizar').addEventListener('click', ()=>{
  const cart = loadCart();
  if(cart.length === 0){ alert('Carrinho vazio.'); return; }

  let total = 0;
  let mensagem = 'Olá! Gostaria de finalizar a compra:%0A%0A';
  cart.forEach(item=>{
    const subtotal = Number(item.price) * Number(item.quantity);
    total += subtotal;
    mensagem += `• ${item.name} (x${item.quantity}) - R$ ${subtotal.toFixed(2)}%0A`;
  });
  mensagem += `%0ATotal: R$ ${total.toFixed(2)}%0AForma de pagamento: PIX`;

  // coloque seu número aqui (DDI+DDD+numero sem + e sem espaços)
  const telefone = '5581996839803';
  const url = `https://wa.me/${telefone}?text=${encodeURIComponent(mensagem)}`;
  window.open(url, '_blank');
});

/* util */
function formatCurrency(v){ return Number(v).toLocaleString('pt-BR', { style:'currency', currency:'BRL' }); }

/* inicializa */
document.addEventListener('DOMContentLoaded', ()=>{ renderCart(); });
