import { products } from "./data.js";
import { renderCategories, renderProducts, openProductModal } from "./ui.js";

const searchInput = document.getElementById("search-input");
const categorySelect = document.getElementById("category-select");
const sortSelect = document.getElementById("sort-select");
const catalogContainer = document.getElementById("catalog-container");
const resultsCount = document.getElementById("results-count");
const productModal = document.getElementById("product-modal");
const modalBody = document.getElementById("modal-body");

const state = {
  searchQuery: "",
  selectedCategory: "all",
  sortOrder: "default"
};

function getPluralLabel(count) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return "товар";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return "товара";
  return "товаров";
}

function updateCatalog() {
  const query = state.searchQuery.trim().toLowerCase();

  let filtered = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(query);
    const matchesCategory =
      state.selectedCategory === "all" || product.category === state.selectedCategory;

    return matchesSearch && matchesCategory;
  });

  if (state.sortOrder === "asc") {
    filtered = [...filtered].sort((a, b) => a.price - b.price);
  } else if (state.sortOrder === "desc") {
    filtered = [...filtered].sort((a, b) => b.price - a.price);
  }

  resultsCount.textContent = `Показано: ${filtered.length} ${getPluralLabel(filtered.length)}`;

  renderProducts(catalogContainer, filtered, (product) => {
    openProductModal(productModal, modalBody, product);
  });
}

// Закрытие модального окна по клику на тёмный фон
productModal.addEventListener("click", (event) => {
  if (event.target === productModal) {
    productModal.close();
  }
});

renderCategories(categorySelect, products);
updateCatalog();

searchInput.addEventListener("input", (event) => {
  state.searchQuery = event.target.value;
  updateCatalog();
});

categorySelect.addEventListener("change", (event) => {
  state.selectedCategory = event.target.value;
  updateCatalog();
});

sortSelect.addEventListener("change", (event) => {
  state.sortOrder = event.target.value;
  updateCatalog();
});
