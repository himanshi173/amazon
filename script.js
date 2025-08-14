document.addEventListener("DOMContentLoaded", () => {
  const boxes = document.querySelectorAll(".box");
  const searchInput = document.querySelector(".search-second");
  const modeToggle = document.getElementById("mode-toggle");
  const clock = document.getElementById("clock");
  const backToTopBtn = document.getElementById("backToTopBtn");
  const categoryButtons = document.querySelectorAll(".category-filter button");
  const cartIcon = document.querySelector(".cart-ic");
  const cartLabel = document.querySelector(".C");

  // Cart panel elements
  const cartPanel = document.getElementById("cart-panel");
  const cartItemsContainer = document.getElementById("cart-items");
  const cartEmptyMessage = document.getElementById("cart-empty");
  const closeCartBtn = document.getElementById("close-cart-btn");

  let cartCount = 0;
  // Store cart items as array of product boxes
  const cartItems = [];

  // Create and add cart display badge on cart icon
  const cartBadge = document.createElement("div");
  cartBadge.className = "cart-badge";
  cartBadge.textContent = cartCount;
  cartIcon.style.position = "relative";
  cartIcon.appendChild(cartBadge);

  // Toast container
  const toastContainer = document.createElement("div");
  toastContainer.className = "toast-container";
  document.body.appendChild(toastContainer);

  // Modal for quick view
  const modal = document.createElement("div");
  modal.className = "modal";
  modal.innerHTML = `
    <div class="modal-content">
      <span class="modal-close">&times;</span>
      <h2 class="modal-title"></h2>
      <div class="modal-image"></div>
      <p class="modal-desc">This is a detailed description of the product.</p>
      <button class="modal-add-btn">Add to Cart</button>
    </div>`;
  document.body.appendChild(modal);

  // Update clock every second
  setInterval(() => {
    const now = new Date();
    clock.textContent = now.toLocaleTimeString();
  }, 1000);

  // Show toast messages
  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.classList.add("show"), 100);
    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 500);
    }, 3000);
  }

  // Filter products by search and category combined
  function filterProducts() {
    const query = searchInput.value.toLowerCase();
    const activeCategory = document.querySelector(".category-filter button.active")?.getAttribute("data-category") || "all";

    boxes.forEach(box => {
      const title = box.querySelector("h2").textContent.toLowerCase();
      const category = box.dataset.category;

      const matchesSearch = title.includes(query);
      const matchesCategory = activeCategory === "all" || category === activeCategory;

      box.style.display = matchesSearch && matchesCategory ? "block" : "none";
    });
  }

  searchInput.addEventListener("input", filterProducts);

  // Category button click handler
  categoryButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      categoryButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      filterProducts();
    });
  });

  // Clear search input button (Escape key)
  searchInput.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      searchInput.value = "";
      filterProducts();
    }
  });

  // Animate cart badge on update
  function updateCartBadge() {
    cartBadge.textContent = cartCount;
    cartBadge.classList.add("cart-badge-animate");
    setTimeout(() => cartBadge.classList.remove("cart-badge-animate"), 300);
  }

  // Modal close button handler
  modal.querySelector(".modal-close").addEventListener("click", () => {
    modal.style.display = "none";
  });

  // Modal add to cart button
  modal.querySelector(".modal-add-btn").addEventListener("click", () => {
    if (!modal.currentBox) return;
    addToCart(modal.currentBox);
    modal.style.display = "none";
  });

  // Show quick view modal on "See more" click
  boxes.forEach(box => {
    const seeMore = box.querySelector("p");
    seeMore.style.cursor = "pointer";

    // Zoom image on hover
    box.querySelector(".box-img").addEventListener("mouseenter", () => {
      box.querySelector(".box-img").classList.add("zoom");
    });
    box.querySelector(".box-img").addEventListener("mouseleave", () => {
      box.querySelector(".box-img").classList.remove("zoom");
    });

    seeMore.addEventListener("click", () => {
      modal.style.display = "block";
      modal.currentBox = box;
      modal.querySelector(".modal-title").textContent = box.querySelector("h2").textContent;
      modal.querySelector(".modal-image").style.backgroundImage = box.querySelector(".box-img").style.backgroundImage;
    });
  });

  // Sticky header
  const header = document.querySelector("header");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 100) {
      header.classList.add("sticky");
    } else {
      header.classList.remove("sticky");
    }
    backToTopBtn.style.display = window.scrollY > 300 ? "block" : "none";
  });

  // Dark/Light mode toggle
  modeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    modeToggle.textContent = document.body.classList.contains("dark-mode") ? "☀️ Light Mode" : "🌙 Dark Mode";
  });

  // Back to top button click
  backToTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Welcome toast on page load
  showToast("Welcome to the Amazon Clone! 🎉");

  // Initial filter setup (show all and activate "All" category)
  categoryButtons.forEach(btn => {
    if (btn.getAttribute("data-category") === "all") btn.classList.add("active");
  });
  filterProducts();

  // Add product to cart function
  function addToCart(box) {
    const productName = box.querySelector("h2").textContent;
    if (cartItems.find(item => item.box === box)) {
      showToast(`"${productName}" is already in the cart.`);
      return;
    }
    cartItems.push({ box, productName });
    cartCount++;
    updateCartBadge();
    showToast(`"${productName}" added to cart!`);
    renderCartItems();
  }

  // Remove product from cart
  function removeFromCart(productName) {
    const index = cartItems.findIndex(item => item.productName === productName);
    if (index !== -1) {
      cartItems.splice(index, 1);
      cartCount--;
      updateCartBadge();
      showToast(`"${productName}" removed from cart.`);
      renderCartItems();
    }
  }

  // Render items in cart panel
  function renderCartItems() {
    cartItemsContainer.innerHTML = "";
    if (cartItems.length === 0) {
      cartEmptyMessage.style.display = "block";
    } else {
      cartEmptyMessage.style.display = "none";
      cartItems.forEach(({ box, productName }) => {
        const imgUrl = box.querySelector(".box-img").style.backgroundImage.replace(/url\(["']?/, '').replace(/["']?\)$/, '');

        const cartItem = document.createElement("div");
        cartItem.className = "cart-item";

        cartItem.innerHTML = `
          <img src="${imgUrl}" alt="${productName}">
          <div class="cart-item-details">
            <h4>${productName}</h4>
          </div>
          <button class="cart-item-remove-btn">Remove</button>
        `;

        // Remove button handler
        cartItem.querySelector(".cart-item-remove-btn").addEventListener("click", () => {
          removeFromCart(productName);
        });

        cartItemsContainer.appendChild(cartItem);
      });
    }
  }

  // Toggle cart panel visibility on cart icon click
  cartIcon.addEventListener("click", () => {
    cartPanel.classList.toggle("open");
  });

  // Close cart panel
  closeCartBtn.addEventListener("click", () => {
    cartPanel.classList.remove("open");
  });
});
