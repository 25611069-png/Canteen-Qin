// Canteen Qin - direct order submission to Google Sheets
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbyOjDzp_GDHPRs9-uS1WAv2h1dQ_E3wQ_TJsJTb1v12uEnltKHyzbUdFN1I4hzpG_r0/exec";

const menu = [
 {id:1,name:"Ayam Geprek + Nasi",category:"Food",price:16000,stock:7,image:"https://commons.wikimedia.org/wiki/Special:FilePath/Ayam_Geprek.jpg?width=640"},
 {id:2,name:"Mie Ayam Bakso",category:"Food",price:13000,stock:18,image:"https://commons.wikimedia.org/wiki/Special:FilePath/Mie_Ayam_Ekstra_Telur_Bakso.jpg?width=640"},
 {id:3,name:"Nasi Goreng Spesial",category:"Food",price:15000,stock:25,image:"https://commons.wikimedia.org/wiki/Special:FilePath/Nasi_goreng_indonesia.jpg?width=640"},
 {id:4,name:"Soto Ayam Lamongan",category:"Food",price:14000,stock:15,image:"https://commons.wikimedia.org/wiki/Special:FilePath/Soto_ayam_lamongan.jpg?width=640"},
 {id:5,name:"Es Jeruk Peras",category:"Beverage",price:6000,stock:3,image:"https://commons.wikimedia.org/wiki/Special:FilePath/Es_jeruk_peras.jpg?width=640"},
 {id:6,name:"Es Teh Manis",category:"Beverage",price:4000,stock:40,image:"https://commons.wikimedia.org/wiki/Special:FilePath/ES_TEH_MANIS.jpg?width=640"},
 {id:7,name:"Kopi Susu Gula Aren",category:"Beverage",price:10000,stock:20,image:"https://commons.wikimedia.org/wiki/Special:FilePath/Es_Kopi_Susu_Gula_Aren.jpg?width=640"},
 {id:8,name:"Gorengan Mix (3 pcs)",category:"Snack",price:5000,stock:30,image:"https://commons.wikimedia.org/wiki/Special:FilePath/Gorengan.JPG?width=640"},
 {id:9,name:"Roti Bakar Coklat Keju",category:"Snack",price:9000,stock:12,image:"https://commons.wikimedia.org/wiki/Special:FilePath/Roti_bakar.jpg?width=640"}
];
const cart = {};
const rupiah = n => "Rp " + n.toLocaleString("id-ID");
const menuList = document.getElementById("menuList");
const orderForm = document.getElementById("orderForm");
const submitButton = document.getElementById("submitOrderBtn");

function renderMenu(filter = "All") {
  menuList.innerHTML = "";
  menu.filter(item => filter === "All" || item.category === filter).forEach(item => {
    const col = document.createElement("div");
    col.className = "col-md-6 col-lg-4";
    col.innerHTML = `<article class="menu-card">
      <div class="menu-card-top"><span class="category-pill">${item.category.toUpperCase()}</span>
      <span class="stock-pill ${item.stock <= 5 ? "low" : ""}">${item.stock <= 5 ? "Low Stock" : "Available"} (${item.stock})</span></div>
      ${item.image ? `<img class="menu-image" src="${item.image}" alt="${item.name}" loading="lazy" referrerpolicy="no-referrer" onerror="this.outerHTML='<div class=&quot;menu-image-placeholder&quot;>Photo unavailable</div>'">` : `<div class="menu-image-placeholder">Photo unavailable</div>`}
      <h3>${item.name}</h3><div class="menu-card-bottom"><span class="menu-price">${rupiah(item.price)}</span>
      <button class="add-btn" type="button">+ Add to order</button></div></article>`;
    col.querySelector(".add-btn").addEventListener("click", () => {
      const qty = cart[item.id] || 0;
      if (qty >= item.stock) { alert("Sorry, available stock for this item has been reached."); return; }
      cart[item.id] = qty + 1;
      renderCart();
      document.getElementById("Order").scrollIntoView({behavior:"smooth"});
    });
    menuList.appendChild(col);
  });
}

function renderCart() {
  const ids = Object.keys(cart).filter(id => cart[id] > 0);
  const box = document.getElementById("cartItems");
  if (!ids.length) {
    box.innerHTML = '<p class="empty-cart mb-0">Your order is empty. Please add a menu item first.</p>';
  } else {
    box.innerHTML = ids.map(id => {
      const product = menu.find(p => p.id === Number(id)), qty = cart[id];
      return `<div class="cart-row"><div><b>${product.name}</b><div class="qty-tools">
        <button type="button" data-id="${id}" data-delta="-1" aria-label="Decrease quantity">−</button>
        <span>${qty}</span><button type="button" data-id="${id}" data-delta="1" aria-label="Increase quantity">+</button>
        </div></div><strong>${rupiah(product.price * qty)}</strong></div>`;
    }).join("");
  }
  const total = ids.reduce((sum,id) => sum + menu.find(p => p.id === Number(id)).price * cart[id], 0);
  document.getElementById("cartTotal").textContent = rupiah(total);
  box.querySelectorAll("button[data-id]").forEach(btn => btn.addEventListener("click", () => {
    const id = Number(btn.dataset.id), product = menu.find(p => p.id === id);
    cart[id] += Number(btn.dataset.delta);
    if (cart[id] <= 0) delete cart[id];
    else if (cart[id] > product.stock) { cart[id] = product.stock; alert(`Only ${product.stock} ${product.name} available.`); }
    renderCart();
  }));
}

document.getElementById("menuFilters").addEventListener("click", event => {
  const button = event.target.closest("button[data-filter]");
  if (!button) return;
  document.querySelectorAll("#menuFilters .filter-btn").forEach(b => b.classList.toggle("active", b === button));
  renderMenu(button.dataset.filter);
});

orderForm.addEventListener("submit", async event => {
  event.preventDefault();
  const ids = Object.keys(cart).filter(id => cart[id] > 0);
  if (!ids.length) { alert("Please add at least one menu item."); return; }
  if (!orderForm.reportValidity()) return;
  if (!GOOGLE_SCRIPT_URL.startsWith("https://script.google.com/macros/s/")) {
    alert("Google Sheets connection is not configured. Add your deployed Apps Script Web App URL in script.js first.");
    return;
  }

  const values = Object.fromEntries(new FormData(orderForm).entries());
  const items = ids.map(id => {
    const p = menu.find(x => x.id === Number(id));
    return {id:p.id, name:p.name, quantity:cart[id], unitPrice:p.price, subtotal:p.price * cart[id]};
  });
  const total = items.reduce((sum,item) => sum + item.subtotal, 0);
  const orderData = {
    orderId:"CQ-" + Date.now(),
    name:String(values.name || "").trim(),
    phone:String(values.phone || "").trim(),
    items, total,
    notes:String(values.notes || "").trim()
  };

  submitButton.disabled = true;
  submitButton.textContent = "Submitting order...";
  try {
    // no-cors prevents a preflight; the browser cannot read the Apps Script response.
    await fetch(GOOGLE_SCRIPT_URL, {
      method:"POST", mode:"no-cors",
      headers:{"Content-Type":"text/plain;charset=utf-8"},
      body:JSON.stringify(orderData)
    });
    alert("Your order request has been sent. Please check the Orders sheet to confirm it was recorded.");
    Object.keys(cart).forEach(id => delete cart[id]);
    renderCart();
    orderForm.reset();
  } catch (error) {
    console.error("Order submission error:", error);
    alert("Could not send the order. Please check your internet connection and try again.");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Place Order";
  }
});
renderMenu();
renderCart();
