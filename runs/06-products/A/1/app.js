const PRODUCTS = [
  { name: "Canvas Bag", category: "Accessories", price: 24 },
  { name: "Desk Lamp", category: "Lighting", price: 48 },
  { name: "Travel Mug", category: "Accessories", price: 18 },
];

const state = {
  category: "All",
  sortAscending: false,
};

function getVisibleProducts(items, category, sortAscending) {
  const filtered =
    category === "All"
      ? items.slice()
      : items.filter((item) => item.category === category);

  if (sortAscending) {
    filtered.sort((a, b) => a.price - b.price);
  }

  return filtered;
}

function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "product";

  const name = document.createElement("h2");
  name.className = "product-name";
  name.textContent = product.name;

  const category = document.createElement("p");
  category.className = "product-category";
  category.textContent = product.category;

  const price = document.createElement("p");
  price.className = "product-price";
  price.textContent = `$${product.price}`;

  card.append(name, category, price);
  return card;
}

function renderCatalog() {
  const list = document.getElementById("product-list");
  const emptyMessage = document.getElementById("empty-message");
  const sortButton = document.getElementById("sort-price-btn");

  const visible = getVisibleProducts(
    PRODUCTS,
    state.category,
    state.sortAscending
  );

  list.replaceChildren(...visible.map(createProductCard));
  emptyMessage.hidden = visible.length > 0;
  sortButton.setAttribute("aria-pressed", String(state.sortAscending));
}

function initCatalog() {
  const categorySelect = document.getElementById("category-select");
  const sortButton = document.getElementById("sort-price-btn");

  categorySelect.value = state.category;
  categorySelect.addEventListener("change", () => {
    state.category = categorySelect.value;
    renderCatalog();
  });

  sortButton.addEventListener("click", () => {
    state.sortAscending = true;
    renderCatalog();
  });

  renderCatalog();
}

initCatalog();
