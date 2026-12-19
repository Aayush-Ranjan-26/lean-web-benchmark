(function () {
  "use strict";

  const PRODUCTS = [
    { name: "Canvas Bag", category: "Accessories", price: 24 },
    { name: "Desk Lamp", category: "Lighting", price: 48 },
    { name: "Travel Mug", category: "Accessories", price: 18 },
  ];

  function getVisibleProducts(items, category, sortByPrice) {
    const filtered = category === "All"
      ? items.slice()
      : items.filter((item) => item.category === category);

    if (sortByPrice) {
      filtered.sort((a, b) => a.price - b.price);
    }

    return filtered;
  }

  function createProductCard(product) {
    const card = document.createElement("article");
    card.className = "product";

    const title = document.createElement("h2");
    title.className = "product-name";
    title.textContent = product.name;

    const meta = document.createElement("div");
    meta.className = "product-meta";

    const category = document.createElement("span");
    category.className = "product-category";
    category.textContent = product.category;

    const price = document.createElement("span");
    price.className = "product-price";
    price.textContent = "$" + product.price;

    meta.append(category, price);
    card.append(title, meta);
    return card;
  }

  function initCatalog() {
    const categorySelect = document.getElementById("category-select");
    const sortButton = document.getElementById("sort-price");
    const productList = document.getElementById("product-list");
    const emptyMessage = document.getElementById("empty-message");

    if (!categorySelect || !sortButton || !productList || !emptyMessage) {
      return;
    }

    let sortByPrice = false;

    function render() {
      const visible = getVisibleProducts(PRODUCTS, categorySelect.value, sortByPrice);
      productList.replaceChildren(...visible.map(createProductCard));
      emptyMessage.hidden = visible.length > 0;
      sortButton.setAttribute("aria-pressed", String(sortByPrice));
    }

    categorySelect.addEventListener("change", render);
    sortButton.addEventListener("click", () => {
      sortByPrice = true;
      render();
    });

    render();
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { PRODUCTS, getVisibleProducts };
  }

  if (typeof document !== "undefined") {
    initCatalog();
  }
})();
