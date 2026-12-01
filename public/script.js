const imageUrl = (image, width = 720) => `https://images.unsplash.com/${image}?auto=format&fit=crop&w=${width}&q=82`;
const money = (amount) => `$${Number(amount).toFixed(0)}`;
const storage = {
  read(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value === null ? fallback : value;
    } catch (error) {
      console.warn(`Could not read ${key} from localStorage.`, error);
      return fallback;
    }
  },
  write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn(`Could not save ${key} to localStorage.`, error);
      showToast("Your browser couldn't save this change.");
    }
  }
};

let products = [];
let cart = storage.read("bloomBlissCart", []);
let wishlist = storage.read("bloomBlissWishlist", []);
let activeCategory = "All flowers";
let searchTerm = "";
let toastTimer;

const productGrid = document.getElementById("productGrid");
const cartDrawer = document.getElementById("cartDrawer");
const wishlistDrawer = document.getElementById("wishlistDrawer");
const overlay = document.getElementById("overlay");
const checkoutModal = document.getElementById("checkoutModal");
const cartItems = document.getElementById("cartItems");
const wishlistItems = document.getElementById("wishlistItems");

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 2500);
}

function productById(id) {
  return products.find((product) => product.id === Number(id));
}

function saveCart() {
  storage.write("bloomBlissCart", cart);
  renderCart();
}

function saveWishlist() {
  storage.write("bloomBlissWishlist", wishlist);
  renderWishlist();
  renderProducts();
}

function filteredProducts() {
  let visible = products.filter((product) => {
    const categoryMatches = activeCategory === "All flowers" || product.category === activeCategory;
    const query = searchTerm.toLowerCase();
    const searchMatches = !query || [product.name, product.category, product.description].some((value) => value.toLowerCase().includes(query));
    return categoryMatches && searchMatches;
  });
  const sort = document.getElementById("sortSelect").value;
  if (sort === "price-low") visible = visible.slice().sort((a, b) => a.price - b.price);
  if (sort === "price-high") visible = visible.slice().sort((a, b) => b.price - a.price);
  if (sort === "name") visible = visible.slice().sort((a, b) => a.name.localeCompare(b.name));
  return visible;
}

function renderProducts() {
  const visible = filteredProducts();
  document.getElementById("emptyState").classList.toggle("hidden", visible.length > 0);
  productGrid.innerHTML = visible.map((product, index) => {
    const wished = wishlist.includes(product.id);
    return `<article class="product-card" style="animation-delay:${Math.min(index * 45, 300)}ms">
      <div class="product-image-wrap">
        <img class="product-image" src="${imageUrl(product.image)}" alt="${product.name} bouquet" loading="lazy">
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
        <button class="wish-button${wished ? " is-wished" : ""}" data-action="wishlist" data-id="${product.id}" aria-label="${wished ? "Remove from" : "Add to"} wishlist" aria-pressed="${wished}"><svg viewBox="0 0 24 24"><path d="M20.8 8.8c0 5.2-8.8 10-8.8 10s-8.8-4.8-8.8-10a4.8 4.8 0 0 1 8.8-2.7 4.8 4.8 0 0 1 8.8 2.7Z"></path></svg></button>
        <button class="quick-add" data-action="add" data-id="${product.id}">Add to bag — ${money(product.price)}</button>
      </div>
      <div class="product-info"><h3>${product.name}</h3><span class="product-price">${money(product.price)}</span>
        <p class="product-description">${product.description}</p><span class="product-category">${product.category}</span>
      </div>
    </article>`;
  }).join("");
}

function addToCart(id) {
  const product = productById(id);
  if (!product) return;
  const line = cart.find((item) => item.productId === product.id);
  if (line) line.quantity += 1;
  else cart.push({ productId: product.id, quantity: 1 });
  saveCart();
  showToast(`${product.name} added to your bag`);
}

function changeQuantity(id, amount) {
  const line = cart.find((item) => item.productId === Number(id));
  if (!line) return;
  line.quantity += amount;
  if (line.quantity < 1) cart = cart.filter((item) => item.productId !== Number(id));
  saveCart();
}

function cartTotal() {
  return cart.reduce((total, item) => {
    const product = productById(item.productId);
    return total + (product ? product.price * item.quantity : 0);
  }, 0);
}

function renderCart() {
  cart = cart.filter((item) => productById(item.productId) && Number.isInteger(item.quantity) && item.quantity > 0);
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById("cartCount").textContent = count;
  document.getElementById("drawerItemCount").textContent = `(${count})`;
  document.getElementById("cartSubtotal").textContent = money(cartTotal());
  document.getElementById("checkoutTotal").textContent = money(cartTotal());
  document.getElementById("shippingNote").textContent = cartTotal() >= 100
    ? "Lovely! Your delivery is on us."
    : `You're ${money(100 - cartTotal())} away from free delivery`;
  if (!cart.length) {
    cartItems.innerHTML = '<div class="drawer-empty"><span>✿</span>Your bag is waiting for a little lovely.<br>Find a bouquet to make their day.</div>';
    return;
  }
  cartItems.innerHTML = cart.map((item) => {
    const product = productById(item.productId);
    return `<div class="cart-line">
      <img src="${imageUrl(product.image, 220)}" alt="" loading="lazy">
      <div class="line-details"><h3>${product.name}</h3><small>${money(product.price)} each</small>
        <div class="quantity-control"><button data-action="quantity" data-id="${product.id}" data-change="-1" aria-label="Decrease ${product.name} quantity">−</button><span>${item.quantity}</span><button data-action="quantity" data-id="${product.id}" data-change="1" aria-label="Increase ${product.name} quantity">+</button></div>
      </div>
      <div class="line-right"><strong>${money(product.price * item.quantity)}</strong><button class="remove-item" data-action="remove-cart" data-id="${product.id}">Remove</button></div>
    </div>`;
  }).join("");
}

function renderWishlist() {
  wishlist = wishlist.filter((id) => productById(id));
  document.getElementById("wishlistCount").textContent = wishlist.length;
  document.getElementById("wishlistCount").classList.toggle("hidden", wishlist.length === 0);
  document.getElementById("drawerWishlistCount").textContent = `(${wishlist.length})`;
  if (!wishlist.length) {
    wishlistItems.innerHTML = '<div class="drawer-empty"><span>♡</span>Your wishlist is a little empty.<br>Save the blooms you love as you browse.</div>';
    return;
  }
  wishlistItems.innerHTML = wishlist.map((id) => {
    const product = productById(id);
    return `<div class="cart-line wish-line">
      <img src="${imageUrl(product.image, 220)}" alt="" loading="lazy">
      <div class="line-details"><h3>${product.name}</h3><small>${money(product.price)} · ${product.category}</small><button class="wish-add" data-action="add" data-id="${product.id}">Add to bag</button></div>
      <div class="line-right"><button class="remove-item" data-action="wishlist" data-id="${product.id}">Remove</button></div>
    </div>`;
  }).join("");
}

function setDrawer(drawer) {
  const opening = !drawer.classList.contains("open");
  cartDrawer.classList.remove("open");
  wishlistDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  wishlistDrawer.setAttribute("aria-hidden", "true");
  if (opening) {
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    overlay.classList.remove("hidden");
    document.body.classList.add("drawer-open");
  } else closeDrawer();
}

function closeDrawer() {
  cartDrawer.classList.remove("open");
  wishlistDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  wishlistDrawer.setAttribute("aria-hidden", "true");
  overlay.classList.add("hidden");
  document.body.classList.remove("drawer-open");
}

function setCategory(category) {
  activeCategory = category;
  document.querySelectorAll(".filter-chip").forEach((chip) => {
    chip.classList.toggle("active", chip.dataset.category === category);
  });
  renderProducts();
}

async function loadProducts() {
  try {
    const response = await fetch("/api/products");
    if (!response.ok) throw new Error(`Products request failed (${response.status})`);
    products = await response.json();
    renderProducts();
    renderCart();
    renderWishlist();
  } catch (error) {
    console.error("Could not load the flower collection.", error);
    productGrid.innerHTML = '<p class="empty-state">We could not load the flower collection. Please refresh and try again.</p>';
  }
}

document.getElementById("categoryTabs").addEventListener("click", (event) => {
  const chip = event.target.closest("[data-category]");
  if (chip) setCategory(chip.dataset.category);
});

document.querySelectorAll("[data-occasion]").forEach((link) => {
  link.addEventListener("click", () => {
    setCategory(link.dataset.occasion);
  });
});

productGrid.addEventListener("click", handleProductAction);
cartItems.addEventListener("click", handleProductAction);
wishlistItems.addEventListener("click", handleProductAction);

function handleProductAction(event) {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const id = Number(button.dataset.id);
  if (button.dataset.action === "add") addToCart(id);
  if (button.dataset.action === "quantity") changeQuantity(id, Number(button.dataset.change));
  if (button.dataset.action === "remove-cart") {
    cart = cart.filter((item) => item.productId !== id);
    saveCart();
    showToast("Flower removed from your bag");
  }
  if (button.dataset.action === "wishlist") {
    wishlist = wishlist.includes(id) ? wishlist.filter((savedId) => savedId !== id) : [...wishlist, id];
    saveWishlist();
    const product = productById(id);
    showToast(wishlist.includes(id) ? `${product.name} saved for later` : `${product.name} removed from wishlist`);
  }
}

document.getElementById("sortSelect").addEventListener("change", renderProducts);
document.getElementById("searchToggle").addEventListener("click", () => {
  const panel = document.getElementById("searchPanel");
  panel.classList.toggle("hidden");
  if (!panel.classList.contains("hidden")) document.getElementById("searchInput").focus();
});
document.getElementById("searchInput").addEventListener("input", (event) => {
  searchTerm = event.target.value.trim();
  renderProducts();
});
document.getElementById("clearSearch").addEventListener("click", () => {
  document.getElementById("searchInput").value = "";
  searchTerm = "";
  renderProducts();
});
document.getElementById("cartToggle").addEventListener("click", () => setDrawer(cartDrawer));
document.getElementById("wishlistToggle").addEventListener("click", () => setDrawer(wishlistDrawer));
document.querySelectorAll("[data-close-drawer]").forEach((button) => button.addEventListener("click", closeDrawer));
overlay.addEventListener("click", closeDrawer);

document.getElementById("checkoutOpen").addEventListener("click", () => {
  if (!cart.length) {
    showToast("Add a little lovely to your bag first");
    return;
  }
  closeDrawer();
  document.getElementById("checkoutFormView").classList.remove("hidden");
  document.getElementById("confirmationView").classList.add("hidden");
  checkoutModal.classList.remove("hidden");
  document.body.classList.add("modal-open");
});

function closeCheckout() {
  checkoutModal.classList.add("hidden");
  document.body.classList.remove("modal-open");
}
document.getElementById("checkoutClose").addEventListener("click", closeCheckout);
document.getElementById("confirmationDone").addEventListener("click", closeCheckout);
checkoutModal.addEventListener("click", (event) => {
  if (event.target === checkoutModal) closeCheckout();
});

const dateInput = document.querySelector('input[name="date"]');
dateInput.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

document.getElementById("checkoutForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const submitButton = form.querySelector(".submit-order");
  const values = Object.fromEntries(new FormData(form).entries());
  const orderPayload = {
    customer: { name: values.name, email: values.email, phone: values.phone },
    delivery: {
      address: values.address,
      city: values.city,
      postalCode: values.postalCode,
      date: values.date,
      note: values.note
    },
    items: cart.map((item) => ({ productId: item.productId, quantity: item.quantity }))
  };
  submitButton.disabled = true;
  submitButton.textContent = "Preparing your flowers...";
  try {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderPayload)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "We couldn't place this order.");
    document.getElementById("confirmationMessage").textContent =
      `Order ${result.orderId} is confirmed for ${values.name}. We can't wait for it to arrive on ${values.date}.`;
    document.getElementById("checkoutFormView").classList.add("hidden");
    document.getElementById("confirmationView").classList.remove("hidden");
    cart = [];
    saveCart();
    form.reset();
    dateInput.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  } catch (error) {
    console.error("Order submission failed.", error);
    showToast(error.message || "We couldn't place your order. Please try again.");
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = 'Place demo order <span>→</span>';
  }
});

document.getElementById("newsletterForm").addEventListener("submit", (event) => {
  event.preventDefault();
  document.getElementById("newsletterMessage").textContent = "You're on the list — expect a little lovely soon.";
  event.currentTarget.reset();
});

const menuToggle = document.getElementById("menuToggle");
menuToggle.addEventListener("click", () => {
  const nav = document.getElementById("mainNav");
  const open = nav.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
document.querySelectorAll("#mainNav a").forEach((link) => {
  link.addEventListener("click", () => {
    document.getElementById("mainNav").classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeDrawer();
    closeCheckout();
  }
});

loadProducts();
