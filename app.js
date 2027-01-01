const products = [
    {
      id: 1,
      name: "Chrono Minimal Watch",
      category: "watches",
      price: 3499,
      desc: "Brushed stainless steel case with matte black strap.",
      gradient: "linear-gradient(135deg, #1e293b, #0284c7)"
    },
    {
      id: 2,
      name: "Solace Polarized Shades",
      category: "eyewear",
      price: 1899,
      desc: "UV400 acetate frame with anti-glare dark lenses.",
      gradient: "linear-gradient(135deg, #312e81, #6366f1)"
    },
    {
      id: 3,
      name: "Nomad Leather Tote",
      category: "bags",
      price: 2799,
      desc: "Full-grain faux leather tote with padded laptop sleeve.",
      gradient: "linear-gradient(135deg, #3f2e21, #b45309)"
    },
    {
      id: 4,
      name: "Orbit Link Chain",
      category: "jewelry",
      price: 1299,
      desc: "Water-resistant 316L stainless steel Cuban link.",
      gradient: "linear-gradient(135deg, #1f2937, #64748b)"
    },
    {
      id: 5,
      name: "Midnight Field Watch",
      category: "watches",
      price: 4199,
      desc: "Water-resistant 5ATM dial with luminous markers.",
      gradient: "linear-gradient(135deg, #064e3b, #10b981)"
    },
    {
      id: 6,
      name: "Aero Slim Crossbody",
      category: "bags",
      price: 1999,
      desc: "Compact everyday sling with magnetic quick-release buckle.",
      gradient: "linear-gradient(135deg, #1e1b4b, #0ea5e9)"
    },
    {
      id: 7,
      name: "Vertex Signet Ring",
      category: "jewelry",
      price: 899,
      desc: "Matte brushed finish ring built for scratch resistance.",
      gradient: "linear-gradient(135deg, #374151, #9ca3af)"
    },
    {
      id: 8,
      name: "Drift Aviator Frame",
      category: "eyewear",
      price: 2199,
      desc: "Lightweight titanium alloy frame with soft nose pads.",
      gradient: "linear-gradient(135deg, #4c1d95, #0284c7)"
    }
  ];
  
  let activeCategory = "all";
  let searchQuery = "";
  let cart = JSON.parse(localStorage.getItem("aura_cart") || "[]");
  
  const grid = document.getElementById("product-grid");
  const cartCountEl = document.getElementById("cart-count");
  const cartItemsEl = document.getElementById("cart-items");
  const cartSubtotalEl = document.getElementById("cart-subtotal");
  const cartDrawer = document.getElementById("cart-drawer");
  const cartOverlay = document.getElementById("cart-overlay");
  const checkoutMsg = document.getElementById("checkout-msg");
  const toast = document.getElementById("toast");
  
  const formatINR = (num) => "₹" + num.toLocaleString("en-IN");
  
  function saveCart() {
    localStorage.setItem("aura_cart", JSON.stringify(cart));
  }
  
  function showToast(text) {
    toast.textContent = text;
    toast.classList.remove("hidden");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.add("hidden"), 1800);
  }
  
  function renderProducts() {
    const filtered = products.filter((p) => {
      const matchCat = activeCategory === "all" || p.category === activeCategory;
      const matchSearch =
        p.name.toLowerCase().includes(searchQuery) ||
        p.desc.toLowerCase().includes(searchQuery);
      return matchCat && matchSearch;
    });
  
    if (!filtered.length) {
      grid.innerHTML = "<p>No accessories match your search.</p>";
      return;
    }
  
    grid.innerHTML = filtered
      .map(
        (p) => `
        <article class="product-card">
          <div class="product-art" style="background: ${p.gradient}">
            ${p.category}
          </div>
          <div class="product-info">
            <span class="product-cat">${p.category}</span>
            <h3 class="product-title">${p.name}</h3>
            <p class="product-desc">${p.desc}</p>
            <div class="product-footer">
              <span class="price">${formatINR(p.price)}</span>
              <button class="btn-primary" onclick="addToCart(${p.id})">Add</button>
            </div>
          </div>
        </article>
      `
      )
      .join("");
  }
  
  function renderCart() {
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  
    cartCountEl.textContent = totalQty;
    cartSubtotalEl.textContent = formatINR(subtotal);
  
    if (!cart.length) {
      cartItemsEl.innerHTML = "<p>Your bag is currently empty.</p>";
      return;
    }
  
    cartItemsEl.innerHTML = cart
      .map(
        (item) => `
        <div class="cart-item">
          <div>
            <strong>${item.name}</strong>
            <div style="font-size:0.85rem;color:var(--muted)">${formatINR(item.price)}</div>
          </div>
          <div class="qty-controls">
            <button class="icon-btn" onclick="updateQty(${item.id}, -1)">-</button>
            <span>${item.qty}</span>
            <button class="icon-btn" onclick="updateQty(${item.id}, 1)">+</button>
          </div>
        </div>
      `
      )
      .join("");
  }
  
  window.addToCart = (id) => {
    const product = products.find((p) => p.id === id);
    const existing = cart.find((item) => item.id === id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ ...product, qty: 1 });
    }
    saveCart();
    renderCart();
    showToast(`Added ${product.name}`);
  };
  
  window.updateQty = (id, delta) => {
    const item = cart.find((i) => i.id === id);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      cart = cart.filter((i) => i.id !== id);
    }
    saveCart();
    renderCart();
  };
  
  // Filters & search
  document.getElementById("category-filters").addEventListener("click", (e) => {
    if (!e.target.matches(".filter-btn")) return;
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    e.target.classList.add("active");
    activeCategory = e.target.dataset.category;
    renderProducts();
  });
  
  document.getElementById("search-input").addEventListener("input", (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    renderProducts();
  });
  
  // Cart drawer
  const toggleDrawer = (open) => {
    cartDrawer.classList.toggle("hidden", !open);
    cartOverlay.classList.toggle("hidden", !open);
    if (open) checkoutMsg.textContent = "";
  };
  
  document.getElementById("cart-toggle").addEventListener("click", () => toggleDrawer(true));
  document.getElementById("cart-close").addEventListener("click", () => toggleDrawer(false));
  cartOverlay.addEventListener("click", () => toggleDrawer(false));
  
  document.getElementById("checkout-btn").addEventListener("click", () => {
    if (!cart.length) {
      checkoutMsg.textContent = "Add at least one item before checking out.";
      return;
    }
    const orderId = "AURA-" + Math.floor(10000 + Math.random() * 90000);
    cart = [];
    saveCart();
    renderCart();
    checkoutMsg.textContent = `Demo order ${orderId} confirmed!`;
  });
  
  // Theme persistence
  if (localStorage.getItem("theme") === "light") {
    document.body.classList.add("light");
  }
  document.getElementById("theme-toggle").addEventListener("click", () => {
    document.body.classList.toggle("light");
    localStorage.setItem("theme", document.body.classList.contains("light") ? "light" : "dark");
  });
  
  renderProducts();
  renderCart();