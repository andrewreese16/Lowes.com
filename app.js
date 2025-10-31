// ---------- PRODUCT DATA ----------
const PRODUCTS = [
  { id: 'p1', title: 'Cordless Drill 18V', sku: 'DR-18V', price: 129.99, img: 'https://images.unsplash.com/photo-1581092795363-7d7b244a3b36?auto=format&fit=crop&w=800&q=60', desc: 'Lightweight cordless drill with 2 batteries.' },
  { id: 'p2', title: 'Interior Paint - White', sku: 'PAINT-W1', price: 24.49, img: 'https://images.unsplash.com/photo-1549187774-b4e9b0445b4f?auto=format&fit=crop&w=800&q=60', desc: 'Washable interior paint.' },
  { id: 'p3', title: '2x4 Lumber (8 ft)', sku: 'LMBR-2X4-8', price: 3.99, img: 'https://images.unsplash.com/photo-1582582422978-6a7c216a23ea?auto=format&fit=crop&w=800&q=60', desc: 'Standard pine lumber.' },
  { id: 'p4', title: 'Hammer 16 oz', sku: 'HAM-16', price: 14.95, img: 'https://images.unsplash.com/photo-1581276879432-15a63a30f8b8?auto=format&fit=crop&w=800&q=60', desc: 'Claw hammer with rubber grip.' }
];

// ---------- CART ----------
const CART_KEY = "mini_lowes_cart_v1";
let cart = JSON.parse(localStorage.getItem(CART_KEY) || "{}");

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  renderCart();
  updateCartCount();
}

function addToCart(id, qty = 1) {
  cart[id] = (cart[id] || 0) + qty;
  saveCart();
}

function updateCartCount() {
  const total = Object.values(cart).reduce((a, b) => a + b, 0);
  document.getElementById("cartCount").textContent = total;
}

// ---------- RENDER PRODUCTS ----------
const productGrid = document.getElementById("productGrid");
const resultMeta = document.getElementById("resultMeta");

function renderProducts(list) {
  productGrid.innerHTML = "";

  if (list.length === 0) {
    productGrid.innerHTML = '<div class="empty">No products found</div>';
    return;
  }

  list.forEach(p => {
    const el = document.createElement("div");
    el.className = "card";
    el.innerHTML = `
      <img src="${p.img}">
      <div style="font-weight:bold">${p.title}</div>
      <div class="muted small">${p.sku}</div>
      <div class="price">$${p.price.toFixed(2)}</div>
      <div style="margin-top:8px; display:flex; gap:8px">
        <button class="btn" data-id="${p.id}" data-action="view">View</button>
        <button class="btn btn-primary" data-id="${p.id}" data-action="add">Add</button>
      </div>
    `;
    productGrid.appendChild(el);
  });
}

productGrid.addEventListener("click", e => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const id = btn.dataset.id;
  const action = btn.dataset.action;

  if (action === "add") addToCart(id, 1);
  if (action === "view") openModal(id);
});

// ---------- SEARCH ----------
document.getElementById("search").addEventListener("input", e => {
  const q = e.target.value.toLowerCase();
  const filtered = PRODUCTS.filter(
    p => p.title.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
  );
  resultMeta.textContent = filtered.length + " results";
  renderProducts(filtered);
});

// ---------- CART RENDER ----------
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");

function renderCart() {
  cartItemsEl.innerHTML = "";
  let total = 0;

  for (const id in cart) {
    const qty = cart[id];
    const p = PRODUCTS.find(x => x.id === id);
    if (!p) continue;

    const subtotal = qty * p.price;
    total += subtotal;

    const item = document.createElement("div");
    item.className = "cart-item";
    item.innerHTML = `
      <img src="${p.img}" style="width:56px;height:56px;object-fit:cover">
      <div style="flex:1">
        <div><strong>${p.title}</strong></div>
        <div class="small">${p.sku}</div>
        <input type="number" class="qty" min="1" value="${qty}" data-id="${id}">
      </div>
      <div>
        <div><strong>$${subtotal.toFixed(2)}</strong></div>
        <button class="btn small remove" data-id="${id}">Remove</button>
      </div>
    `;
    cartItemsEl.appendChild(item);
  }

  if (Object.keys(cart).length === 0) {
    cartItemsEl.innerHTML = '<div class="empty">Your cart is empty.</div>';
  }

  cartTotalEl.textContent = "$" + total.toFixed(2);
}

// Qty change
cartItemsEl.addEventListener("change", e => {
  if (e.target.classList.contains("qty")) {
    const id = e.target.dataset.id;
    cart[id] = Math.max(1, parseInt(e.target.value));
    saveCart();
  }
});

// Remove item
cartItemsEl.addEventListener("click", e => {
  if (e.target.classList.contains("remove")) {
    delete cart[e.target.dataset.id];
    saveCart();
  }
});

// Clear cart
document.getElementById("clearCart").addEventListener("click", () => {
  cart = {};
  saveCart();
});

// Checkout
document.getElementById("checkoutBtn").addEventListener("click", () => {
  alert("Checkout simulated — no payments processed.");
});

// ---------- MODAL ----------
const modalBackdrop = document.getElementById("modalBackdrop");
const modalTitle = document.getElementById("modalTitle");
const modalImage = document.getElementById("modalImage");
const modalDesc = document.getElementById("modalDesc");
const modalPrice = document.getElementById("modalPrice");
const modalSku = document.getElementById("modalSku");
const modalQty = document.getElementById("modalQty");
let currentProduct = null;

function openModal(id) {
  currentProduct = PRODUCTS.find(p => p.id === id);

  modalTitle.textContent = currentProduct.title;
  modalImage.src = currentProduct.img;
  modalDesc.textContent = currentProduct.desc;
  modalSku.textContent = "SKU: " + currentProduct.sku;
  modalPrice.textContent = "$" + currentProduct.price.toFixed(2);

  modalBackdrop.style.display = "flex";
}

document.getElementById("modalAdd").addEventListener("click", () => {
  const qty = parseInt(modalQty.value) || 1;
  addToCart(currentProduct.id, qty);
  modalBackdrop.style.display = "none";
});

document.getElementById("closeModal").addEventListener("click", () => {
  modalBackdrop.style.display = "none";
});

// Click outside closes modal
modalBackdrop.addEventListener("click", e => {
  if (e.target === modalBackdrop) {
    modalBackdrop.style.display = "none";
  }
});

// ---------- INITIAL LOAD ----------
renderProducts(PRODUCTS);
renderCart();
updateCartCount();
