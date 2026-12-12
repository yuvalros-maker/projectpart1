/*
 * cart-store.js – ניהול העגלה בדפדפן (localStorage).
 * כל פריט בעגלה: { productId, size, quantity, price }
 * price הוא המחיר בזמן ההוספה לעגלה. השרת משווה אותו למחיר העדכני בזמן ההזמנה.
 */

const CART_KEY = "mfkdt-cart";

function getCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

// שמירה, ועדכון המונה בכותרת של העמוד
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function findCartItem(cart, productId, size) {
  return cart.find((item) => item.productId === productId && item.size === size);
}

// כמה יחידות מאותה חולצה ובאותה מידה כבר נמצאות בעגלה
function getQuantityInCart(productId, size) {
  const item = findCartItem(getCart(), productId, size);
  return item ? item.quantity : 0;
}

// הוספה לעגלה. אם אותה חולצה באותה מידה כבר קיימת – מגדילים את הכמות שלה
function addToCart(productId, size, quantity, price) {
  const cart = getCart();
  const existing = findCartItem(cart, productId, size);
  if (existing) {
    existing.quantity += quantity;
    existing.price = price;
  } else {
    cart.push({ productId, size, quantity, price });
  }
  saveCart(cart);
}

function updateCartItemQuantity(productId, size, quantity) {
  const cart = getCart();
  const item = findCartItem(cart, productId, size);
  if (item) {
    item.quantity = quantity;
    saveCart(cart);
  }
}

function updateCartItemPrice(productId, size, price) {
  const cart = getCart();
  const item = findCartItem(cart, productId, size);
  if (item) {
    item.price = price;
    saveCart(cart);
  }
}

function removeFromCart(productId, size) {
  const cart = getCart().filter((item) => !(item.productId === productId && item.size === size));
  saveCart(cart);
}

function clearCart() {
  saveCart([]);
}

// מספר הפריטים שנבחרו (סכום הכמויות)
function getCartCount() {
  return getCart().reduce((sum, item) => sum + item.quantity, 0);
}

function getCartTotal(cart) {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}
