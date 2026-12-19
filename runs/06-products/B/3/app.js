(function () {
  "use strict";

  var PRODUCTS = [
    {
      name: "Canvas Bag",
      category: "Accessories",
      price: 24,
      svg:
        '<svg viewBox="0 0 120 96" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M40 34V24a20 20 0 0 1 40 0v10" stroke="#0B3D2E" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M24 34h72l-6 50a6 6 0 0 1-6 5H36a6 6 0 0 1-6-5L24 34Z" fill="#FFFFFF" stroke="#0B3D2E" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<path d="M26.5 48h67" stroke="#E2E0D8" stroke-width="2.5"/>' +
        '<circle cx="60" cy="60" r="6" fill="#F5A623"/>' +
        "</svg>"
    },
    {
      name: "Desk Lamp",
      category: "Lighting",
      price: 48,
      svg:
        '<svg viewBox="0 0 120 96" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<path d="M36 46L46 18h28l10 28H36Z" fill="#FFFFFF" stroke="#0B3D2E" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<path d="M52 46c0 4.418 3.582 8 8 8s8-3.582 8-8" fill="#F5A623"/>' +
        '<path d="M60 46v36" stroke="#0B3D2E" stroke-width="4" stroke-linecap="round"/>' +
        '<rect x="40" y="80" width="40" height="8" rx="4" fill="#0B3D2E"/>' +
        "</svg>"
    },
    {
      name: "Travel Mug",
      category: "Accessories",
      price: 18,
      svg:
        '<svg viewBox="0 0 120 96" fill="none" xmlns="http://www.w3.org/2000/svg">' +
        '<rect x="40" y="18" width="40" height="10" rx="3" fill="#0B3D2E"/>' +
        '<path d="M42 28h36l-4 54a6 6 0 0 1-6 6H52a6 6 0 0 1-6-6L42 28Z" fill="#FFFFFF" stroke="#0B3D2E" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<rect x="41.5" y="48" width="37" height="16" rx="2" fill="#F5A623" fill-opacity="0.28" stroke="#F5A623" stroke-width="2.5"/>' +
        "</svg>"
    }
  ];

  var categorySelect = document.getElementById("category-select");
  var sortPriceBtn = document.getElementById("sort-price-btn");
  var productList = document.getElementById("product-list");
  var resultsStatus = document.getElementById("results-status");

  var state = {
    category: "All",
    sortAscending: false
  };

  function getFilteredProducts() {
    var items = PRODUCTS.filter(function (product) {
      if (state.category === "All") {
        return true;
      }
      return product.category === state.category;
    });

    if (state.sortAscending) {
      items = items.slice().sort(function (a, b) {
        return a.price - b.price;
      });
    }

    return items;
  }

  function createProductCard(product) {
    var article = document.createElement("article");
    article.className = "product";
    article.dataset.category = product.category;
    article.dataset.price = String(product.price);

    var media = document.createElement("div");
    media.className = "product-media";
    media.setAttribute("aria-hidden", "true");
    media.innerHTML = product.svg;

    var body = document.createElement("div");
    body.className = "product-body";

    var header = document.createElement("div");
    header.className = "product-header";

    var title = document.createElement("h2");
    title.className = "product-title";
    title.textContent = product.name;

    var price = document.createElement("p");
    price.className = "product-price";
    price.textContent = "$" + product.price;

    var category = document.createElement("p");
    category.className = "product-category";
    category.textContent = product.category;

    header.appendChild(title);
    header.appendChild(price);
    body.appendChild(header);
    body.appendChild(category);
    article.appendChild(media);
    article.appendChild(body);

    return article;
  }

  function render() {
    var items = getFilteredProducts();
    productList.innerHTML = "";

    if (items.length === 0) {
      var emptyMessage = document.createElement("p");
      emptyMessage.className = "empty-state";
      emptyMessage.setAttribute("role", "status");
      emptyMessage.textContent = "No products";
      productList.appendChild(emptyMessage);
      resultsStatus.textContent = "Showing 0 products";
      return;
    }

    var fragment = document.createDocumentFragment();
    items.forEach(function (product) {
      fragment.appendChild(createProductCard(product));
    });
    productList.appendChild(fragment);

    var countLabel = items.length === 1 ? "1 product" : items.length + " products";
    var sortSuffix = state.sortAscending ? " · sorted by price ascending" : "";
    resultsStatus.textContent = "Showing " + countLabel + sortSuffix;
  }

  categorySelect.addEventListener("change", function () {
    state.category = categorySelect.value;
    render();
  });

  sortPriceBtn.addEventListener("click", function () {
    state.sortAscending = true;
    sortPriceBtn.setAttribute("aria-pressed", "true");
    render();
  });

  state.category = categorySelect.value || "All";
  render();
})();
