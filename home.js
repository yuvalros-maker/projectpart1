/*
 * home.js – עמוד הבית: טעינת הקולקציה מה"שרת" והצגת כרטיס לכל חולצה.
 */

const productGrid = document.getElementById("product-grid");
const collectionStatus = document.getElementById("collection-status");
const cardTemplate = document.getElementById("product-card-template");

function isSoldOut(product) {
  return SIZES.every((size) => (product.stock[size] || 0) === 0);
}

// יוצרת כרטיס מוצר מתוך התבנית שב־HTML
function createProductCard(product) {
  const card = cardTemplate.content.cloneNode(true);
  const productUrl = `product.html?id=${encodeURIComponent(product.id)}`;

  const image = card.querySelector("img");
  image.src = product.image;
  image.alt = product.name;

  card.querySelector(".product-card-image").href = productUrl;
  card.querySelector(".product-card-name").textContent = product.name;
  card.querySelector(".product-card-price").textContent = formatPrice(product.price);

  const button = card.querySelector(".product-card-button");
  button.href = productUrl;
  button.setAttribute("aria-label", `לצפייה במוצר: ${product.name}`);

  if (isSoldOut(product)) {
    card.querySelector(".badge-soldout").hidden = false;
    card.querySelector(".product-card").classList.add("is-soldout");
  }
  return card;
}

function showRetryButton() {
  const retryButton = document.createElement("button");
  retryButton.type = "button";
  retryButton.className = "btn btn-outline";
  retryButton.textContent = "ניסיון נוסף";
  retryButton.addEventListener("click", loadCollection);
  collectionStatus.append(" ", retryButton);
}

async function loadCollection() {
  collectionStatus.textContent = "טוען את הקולקציה...";
  productGrid.replaceChildren();

  try {
    const products = await fetchProducts();

    if (products.length === 0) {
      collectionStatus.textContent = "אין כרגע חולצות זמינות בקולקציה. כדאי לחזור בקרוב.";
      return;
    }

    products.forEach((product) => {
      productGrid.append(createProductCard(product));
    });
    collectionStatus.textContent = "";
  } catch (error) {
    collectionStatus.textContent = "לא הצלחנו לטעון את הקולקציה.";
    showRetryButton();
  }
}

loadCollection();
