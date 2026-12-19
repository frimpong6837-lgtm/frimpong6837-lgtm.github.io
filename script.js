// Feature 1: Mobile navigation menu toggle
const toggleBtn = document.querySelector(".menu-toggle");
const navEl = document.querySelector("#primary-nav");

if (toggleBtn && navEl) {
  toggleBtn.addEventListener("click", () => {
    const isOpen = navEl.classList.toggle("open");
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
  });
}

// Feature 2: Catalog category filtering & keyword search
const filterButtons = document.querySelectorAll(".filter-btn");
const searchInput = document.querySelector("#search-input");
const cards = document.querySelectorAll("#product-grid .card");

let activeCategory = "all";

function applyCatalogFilters() {
  const query = (searchInput?.value || "").trim().toLowerCase();

  cards.forEach((card) => {
    const category = card.dataset.category || "";
    const haystack = `${card.textContent} ${card.dataset.name || ""}`.toLowerCase();
    const matchesCategory = activeCategory === "all" || category === activeCategory;
    const matchesQuery = !query || haystack.includes(query);
    card.hidden = !(matchesCategory && matchesQuery);
  });
}

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.dataset.category || "all";
    applyCatalogFilters();
  });
});

searchInput?.addEventListener("input", applyCatalogFilters);

// Pre-select product line from ?item= query parameter on order.html
const form = document.querySelector("#wholesale-form");
if (form) {
  const params = new URLSearchParams(window.location.search);
  const preselected = params.get("item");
  const productSelect = document.querySelector("#product-line");
  if (preselected && productSelect) {
    productSelect.value = preselected;
  }

  // Restore saved dispatch route preference
  const routeSelect = document.querySelector("#dispatch-route");
  const savedRoute = localStorage.getItem("fs_preferred_route");
  if (savedRoute && routeSelect) {
    routeSelect.value = savedRoute;
  }
  routeSelect?.addEventListener("change", () => {
    localStorage.setItem("fs_preferred_route", routeSelect.value);
  });

  // Feature 3: Form validation & dispatch summary
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const setError = (id, msg) => {
      const el = document.querySelector(`.error[data-for="${id}"]`);
      if (el) el.textContent = msg;
    };

    const buyerName = document.querySelector("#buyer-name").value.trim();
    const phoneMomo = document.querySelector("#phone-momo").value.trim();
    const productLine = document.querySelector("#product-line").value;
    const packQty = Number(document.querySelector("#pack-qty").value);
    const dispatchRoute = document.querySelector("#dispatch-route").value;
    const paymentMethod = document.querySelector("#payment-method").value;

    let valid = true;
    setError("buyer-name", "");
    setError("phone-momo", "");
    setError("product-line", "");
    setError("pack-qty", "");

    if (buyerName.length < 2) {
      setError("buyer-name", "Please enter a buyer or shop name.");
      valid = false;
    }
    if (!/^[0-9+\s-]{9,15}$/.test(phoneMomo)) {
      setError("phone-momo", "Enter a valid phone or MoMo number.");
      valid = false;
    }
    if (!productLine) {
      setError("product-line", "Choose a wholesale product line.");
      valid = false;
    }
    if (!Number.isFinite(packQty) || packQty < 1) {
      setError("pack-qty", "Quantity must be at least 1 pack.");
      valid = false;
    }

    const statusBox = document.querySelector("#form-status");
    if (!valid || !statusBox) return;

    statusBox.hidden = false;
    statusBox.innerHTML = `
      <strong>Wholesale Request Ready:</strong> ${packQty} pack(s) of
      <strong>${productLine}</strong> for <strong>${buyerName}</strong> via
      <strong>${dispatchRoute}</strong> (${paymentMethod}).
    `;
  });
}
