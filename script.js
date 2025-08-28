// script.js
const STORAGE_KEY = 'techzone_cart';

/* lista de produtos (edite nomes, preços e imagens) */
const PRODUCTS = [
  { id: 'charger-turbo', name: 'Carregador Turbo', price: 59.90, image: 'https://via.placeholder.com/300x300?text=Carregador' },
  { id: 'capa-silicone', name: 'Capa de Silicone', price: 39.90, image: 'https://via.placeholder.com/300x300?text=Capa' },
  { id: 'pelicula-vidro', name: 'Película de Vidro', price: 29.90, image: 'https://via.placeholder.com/300x300?text=Pel%C3%ADcula' },
  { id: 'fone-bluetooth', name: 'Fone Bluetooth', price: 99.90, image: 'https://via.placeholder.com/300x300?text=Fone' },
  { id: 'carregador-veicular', name: 'Carregador Veicular', price: 49.90, image: 'https://via.placeholder.com/300x300?text=Carregador+Veicular' },
  { id: 'powerbank-10000', name: 'Powerbank 10000mAh', price: 129.90, image: 'https://via.placeholder.com/300x300?text=Powerbank' },
  { id: 'suporte-veicular', name: 'Suporte Veicular', price: 49.90, image: 'https://via.placeholder.com/300x300?text=Suporte' },
  { id: 'caixa-bluetooth', name: 'Caixa Bluetooth', price: 199.90, image: 'https://via.placeholder.com/300x300?text=Caixa+Bluetooth' },
  { id: 'cabo-usb-c', name: 'Cabo USB-C', price: 29.90, image: 'https://via.placeholder.com/300x300?text=Cabo+USB-C' },
  { id: 'teclado-bluetooth', name: 'Teclado Bluetooth', price: 129.90, image: 'https://via.placeholder.com/300x300?text=Teclado' }
];

/* MIGRAÇÃO: caso tenha carrinho antigo em 'cart' ou 'carrinho', converte para padrão atual */
function migrateLegacy() {
  const existing = localStorage.getItem(STORAGE_KEY);
  if (existing) return; // já tem no formato novo

  const legacy = localStorage.getItem('cart') || localStorage.getItem('carrinho');
  if (!legacy) return;

  try {
    const parsed = JSON.parse(legacy);
    if (!Array.isArray(parsed)) return;
    const mapped = parsed.map(item => {
      // tenta mapear diversos formatos antigos
      const name = item.name || item.nome || item.nomeProduto || item.title || 'Produto';
      const price = parseFloat(item.price ?? item.preco ?? item.valor ?? 0) || 0;
      const quantity = parseInt(item.quantity ?? item.qtd ?? item.qtdProduto ?? item.quantidade ?? 1) || 1;
      const image = item.image || item.img || 'https://via.placeholder.com/300x300?text=Produto';
      const id = item.id || name.toLowerCase().replace(/\s+/g,'-');
      return { id, name, price: Number(price), image, quantity };
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mapped));
  } catch(e){}
}

/* carregamento / salvamento */
function loadCart() {
  migrateLegacy();
  return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
}
function saveCart(cart){ localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); updateCartCount(); }

/* atualiza contador no header */
function updateCartCount(){
  const cart = loadCart();
  const total = cart.reduce((acc, it)=> acc + (Number(it.quantity)||0), 0);
  const el = document.getElementById('cart-count');
  if(el) el.textContent = total;
}

/* renderiza lista de produtos na página */
function renderProducts(){
  const container = document.getElementById('produtos');
  container.innerHTML = '';
  PRODUCTS.forEach(p=>{
    const card = document.createElement('div');
    card.className = 'produto-card';
    card.innerHTML = `
      <img src="${p.image}" alt="${p.name}">
      <div class="produto-info">
        <h3>${p.name}</h3>
        <div class="preco">${formatCurrency(p.price)}</div>
        <input type="number" class="qtd" min="1" value="1" />
        <div>
          <button class="btn btn-add">Adicionar ao carrinho</button>
        </div>
      </div>
    `;
    // botão add
    const btn = card.querySelector('.btn-add');
    btn.addEventListener('click', ()=>{
      const qty = parseInt(card.querySelector('.qtd').value) || 1;
      addToCart({ id: p.id, name: p.name, price: Number(p.price), image: p.image, quantity: qty });
      alert(`${qty}x ${p.name} adicionado(s) ao carrinho.`);
    });
    container.appendChild(card);
  });
}

/* adiciona mesclando por id */
function addToCart(item){
  const cart = loadCart();
  const idx = cart.findIndex(i => i.id === item.id);
  if(idx > -1){
    cart[idx].quantity = Number(cart[idx].quantity) + Number(item.quantity);
  } else {
    cart.push({...item, quantity: Number(item.quantity)});
  }
  saveCart(cart);
}

/* util */
function formatCurrency(v){
  return v.toLocaleString('pt-BR', { style:'currency', currency:'BRL' });
}

/* inicializa */
document.addEventListener('DOMContentLoaded', ()=>{
  renderProducts();
  updateCartCount();
});
