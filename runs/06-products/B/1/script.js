(function () {
  "use strict";

  const PRODUCTS = [
    { id: "canvas-bag", name: "Canvas Bag", category: "Accessories", price: 24 },
    { id: "desk-lamp", name: "Desk Lamp", category: "Lighting", price: 48 },
    { id: "travel-mug", name: "Travel Mug", category: "Accessories", price: 18 }
  ];

  const ICONS = {
    "canvas-bag":
      '<path d="M6 8h12l1 12H5L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    "desk-lamp":
      '<path d="M9 18h6"/><path d="M12 18v-5"/><path d="M12 13L8 9"/><path d="M7 9l4-4 5 5-4 4z"/>',
    "travel-mug":
      '<path d="M7 7h10l-1 13H8L7 7z"/><path d="M6 7h12"/><path d="M9 7V5h6v2"/><path d="M8 12h8"/>'
  };

  const categorySelect = document.getElementById("category-select");
  const sortPriceBtn = document.getElementById("sort-price-btn");
  const productList = document.getElementById("product-list");
  const emptyMessage = document.getElementById("empty-message");

  let sortAscending = false;

  function renderProducts() {
    const selectedCategory = categorySelect.value;

    let visibleProducts =
      selectedCategory === "All"
        ? PRODUCTS.slice()
        : PRODUCTS.filter(function (product) {
            return product.category === selectedCategory;
          });

    if (sortAscending) {
      visibleProducts.sort(function (a, b) {
        return a.price - b.price;
      });
    }

    productList.innerHTML = "";

    if (visibleProducts.length === 0) {
      emptyMessage.hidden = false;
      return;
    }

    emptyMessage.hidden = true;

    const fragment = document.createDocumentFragment();

    visibleProducts.forEach(function (product) {
      const card = document.createElement("article");
      card.className = "product";
      card.dataset.category = product.category;
      card.dataset.price = String(product.price);

      const visual = document.createElement("div");
      visual.className = "product-visual";
      visual.setAttribute("aria-hidden", "true");
      visual.innerHTML =
        '<svg viewBox="0 0 24 24" focusable="false">' +
        (ICONS[product.id] || '<rect x="5" y="5" width="14" height="14" rx="2"/>') +
        "</svg>";

      const body = document.createElement("div");
      body.className = "product-body";

      const category = document.createElement("p");
      category.className = "product-category";
      category.textContent = product.category;

      const name = document.createElement("h2");
      name.className = "product-name";
      name.textContent = product.name;

      const price = document.createElement("p");
      price.className = "product-price";
      price.textContent = "$" + product.price;

      body.appendChild(category);
      body.appendChild(name);
      body.appendChild(price);

      card.appendChild(visual);
      card.appendChild(body);
      fragment.appendChild(card);
    });

    productList.appendChild(fragment);
  }

  categorySelect.addEventListener("change", renderProducts);

  sortPriceBtn.addEventListener("click", function () {
    sortAscending = true;
    sortPriceBtn.setAttribute("aria-pressed", "true");
    renderProducts();
  });

  renderProducts();
})();
