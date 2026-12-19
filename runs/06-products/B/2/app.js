(function () {
  "use strict";

  const PRODUCTS = [
    { name: "Canvas Bag", category: "Accessories", price: 24, icon: "bag" },
    { name: "Desk Lamp", category: "Lighting", price: 48, icon: "lamp" },
    { name: "Travel Mug", category: "Accessories", price: 18, icon: "mug" }
  ];

  const CATEGORY_ICONS = {
    bag: '<svg class="product-icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 18h24l2 22H10l2-22z"/><path d="M18 18v-4a6 6 0 0 1 12 0v4"/></svg>',
    lamp: '<svg class="product-icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 24l5-14h8l5 14H15z"/><path d="M24 24v14"/><path d="M16 38h16"/></svg>',
    mug: '<svg class="product-icon" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 14h20l-2 24H16l-2-24z"/><path d="M12 14h24"/><path d="M18 10h12"/></svg>'
  };

  const categorySelect = document.getElementById("category-select");
  const sortPriceBtn = document.getElementById("sort-price-btn");
  const productGrid = document.getElementById("product-grid");
  const emptyMessage = document.getElementById("empty-message");
  const resultCount = document.getElementById("result-count");

  let sortAscending = false;

  function getFilteredAndSortedProducts() {
    const selectedCategory = categorySelect.value;

    const filtered =
      selectedCategory === "All"
        ? PRODUCTS.slice()
        : PRODUCTS.filter(function (item) {
            return item.category === selectedCategory;
          });

    if (sortAscending) {
      filtered.sort(function (a, b) {
        return a.price - b.price;
      });
    }

    return filtered;
  }

  function createProductCard(item) {
    const card = document.createElement("article");
    card.className = "product";
    card.dataset.category = item.category;
    card.dataset.price = String(item.price);

    const visual = document.createElement("div");
    visual.className = "product-visual";
    visual.innerHTML = CATEGORY_ICONS[item.icon] || "";

    const body = document.createElement("div");
    body.className = "product-body";

    const header = document.createElement("div");
    header.className = "product-header";

    const name = document.createElement("h2");
    name.className = "product-name";
    name.textContent = item.name;

    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent = "$" + item.price;

    const category = document.createElement("p");
    category.className = "product-category";
    category.textContent = item.category;

    header.appendChild(name);
    header.appendChild(price);
    body.appendChild(header);
    body.appendChild(category);
    card.appendChild(visual);
    card.appendChild(body);

    return card;
  }

  function render() {
    const items = getFilteredAndSortedProducts();

    productGrid.innerHTML = "";

    if (items.length === 0) {
      emptyMessage.hidden = false;
      productGrid.hidden = true;
      resultCount.textContent = "0 items";
      return;
    }

    emptyMessage.hidden = true;
    productGrid.hidden = false;
    resultCount.textContent =
      items.length === 1 ? "1 item" : items.length + " items";

    const fragment = document.createDocumentFragment();
    items.forEach(function (item) {
      fragment.appendChild(createProductCard(item));
    });
    productGrid.appendChild(fragment);
  }

  categorySelect.addEventListener("change", render);

  sortPriceBtn.addEventListener("click", function () {
    sortAscending = true;
    sortPriceBtn.setAttribute("aria-pressed", "true");
    render();
  });

  render();
})();
