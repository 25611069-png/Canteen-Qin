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
const cart={};
const rupiah=n=>"Rp "+n.toLocaleString("id-ID");
const menuList=document.getElementById("menuList");
function renderMenu(filter="All"){
 menuList.innerHTML="";
 menu.filter(item=>filter==="All"||item.category===filter).forEach(item=>{
  const col=document.createElement("div");col.className="col-md-6 col-lg-4";
  col.innerHTML=`<article class="menu-card"><div class="menu-card-top"><span class="category-pill">${item.category.toUpperCase()}</span><span class="stock-pill ${item.stock<=5?"low":""}">${item.stock<=5?"Low Stock":"Available"} (${item.stock})</span></div>${item.image?`<img class="menu-image" src="${item.image}" alt="${item.name}" loading="lazy" referrerpolicy="no-referrer" onerror="this.outerHTML='<div class=&quot;menu-image-placeholder&quot;>Photo unavailable</div>'">`:`<div class="menu-image-placeholder">Menu photo will be added here</div>`}<h3>${item.name}</h3><div class="menu-card-bottom"><span class="menu-price">${rupiah(item.price)}</span><button class="add-btn" type="button">+ Add to order</button></div></article>`;
  col.querySelector("button").addEventListener("click",()=>{cart[item.id]=(cart[item.id]||0)+1;if(cart[item.id]>item.stock)cart[item.id]=item.stock;renderCart();document.getElementById("Order").scrollIntoView({behavior:"smooth"});});
  menuList.appendChild(col);
 });
}
function renderCart(){
 const ids=Object.keys(cart).filter(id=>cart[id]>0);
 const box=document.getElementById("cartItems");
 if(!ids.length){box.innerHTML='<p class="empty-cart mb-0">Your order is empty. Please add a menu item first.</p>';}
 else{box.innerHTML=ids.map(id=>{const p=menu.find(x=>x.id==id),q=cart[id];return `<div class="cart-row"><div><b>${p.name}</b><div class="qty-tools"><button type="button" data-id="${id}" data-delta="-1">−</button><span>${q}</span><button type="button" data-id="${id}" data-delta="1">+</button></div></div><strong>${rupiah(p.price*q)}</strong></div>`}).join("");}
 const total=ids.reduce((sum,id)=>sum+menu.find(p=>p.id==id).price*cart[id],0);
 document.getElementById("cartTotal").textContent=rupiah(total);
 box.querySelectorAll("button[data-id]").forEach(btn=>btn.addEventListener("click",()=>{const id=btn.dataset.id;cart[id]+=Number(btn.dataset.delta);if(cart[id]<=0)delete cart[id];renderCart();}));
}
document.getElementById("menuFilters").addEventListener("click",e=>{const GOOGLE_SCRIPT_URL = "https://docs.google.com/spreadsheets/d/1ONxwvQYZUrRKOsi0rf9QmHbzhScxXCHXgB-rvTMcrNE/edit?gid=877577859#gid=877577859";

document.getElementById("orderForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const ids = Object.keys(cart).filter(id => cart[id] > 0);

    if (ids.length === 0) {
        alert("Please add at least one menu item.");
        return;
    }

    const form = Object.fromEntries(
        new FormData(e.currentTarget).entries()
    );

    const items = ids.map(id => {
        const p = menu.find(x => x.id == id);
        return `${p.name} x ${cart[id]}`;
    }).join(", ");

    const total = ids.reduce((sum, id) => {
        return sum + menu.find(p => p.id == id).price * cart[id];
    }, 0);

    const orderData = {
        name: form.name,
        phone: form.phone,
        items: items,
        total: total,
        notes: form.notes || ""
    };

    const submitButton = e.currentTarget.querySelector(
        'button[type="submit"]'
    );

    submitButton.disabled = true;
    submitButton.textContent = "Sending order...";

    try {
        await fetch(GOOGLE_SCRIPT_URL, {
            method: "POST",
            mode: "no-cors",
            headers: {
                "Content-Type": "text/plain;charset=utf-8"
            },
            body: JSON.stringify(orderData)
        });

        alert("Order sent! Please wait for confirmation.");

        Object.keys(cart).forEach(id => delete cart[id]);

        renderCart();
        e.currentTarget.reset();

    } catch (error) {
        alert("Failed to send order. Please try again.");
        console.error(error);

    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Continue Order via WhatsApp";
    }
});
renderMenu();renderCart();
