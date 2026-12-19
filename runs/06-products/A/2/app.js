const PRODUCTS = [
  { name: "Canvas Bag", category: "Accessories", price: 24 },
  { name: "Desk Lamp", category: "Lighting", price: 48 },
  { name: "Travel Mug", category: "Accessories", price: 18 }
];

function getVisibleProducts(items, category, sortAsc) {
  const filtered = category === "All"
    ? items.slice()
    : items.filter((item) => item.category === category);

  if (sortAsc) {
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

function initCatalog() {
  const categorySelect = document.getElementById("category-select");
  const sortButton = document.getElementById("sort-price");
  const grid = document.getElementById("product-grid");
  const emptyMessage = document.getElementById("empty-message");

  let sortAsc = false;

  function render() {
    const visible = getVisibleProducts(PRODUCTS, categorySelect.value, sortAsc);
    grid.replaceChildren();

    if (visible.length === 0) {
      grid.hidden = true;
      emptyMessage.hidden = false;
      return;
    }

    grid.hidden = false;
    emptyMessage.hidden = true;
    visible.forEach((product) => {
      grid.append(createProductCard(product));
    });
  }

  categorySelect.addEventListener("change", render);

  sortButton.addEventListener("click", () => {
    sortAsc = true;
    sortButton.setAttribute("aria-pressed", "true");
    render();
  });

  render();
}

initCatalog();
