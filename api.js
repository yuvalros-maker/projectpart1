/*
 * api.js – סימולציה של השרת.
 * בחלק ב' אין עדיין שרת אמיתי, ולכן הפונקציות כאן מחזירות Promise עם השהיה קצרה,
 * כמו בקשה אמיתית לשרת. המלאי וההזמנות נשמרים ב־localStorage במקום בבסיס נתונים.
 * בחלק ג' נחליף את גוף הפונקציות בקריאות fetch לשרת, והעמודים לא יצטרכו להשתנות.
 */

const STOCK_KEY = "mfkdt-demo-stock";
const ORDERS_KEY = "mfkdt-demo-orders";

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readJson(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// המלאי הנוכחי. בפעם הראשונה הוא נלקח מ־data.js
function getStockTable() {
  const initial = {};
  PRODUCTS.forEach((product) => {
    initial[product.id] = { ...product.stock };
  });
  // מוצר שנוסף ל־data.js אחרי שהמלאי נשמר מקבל את המלאי ההתחלתי שלו
  return { ...initial, ...readJson(STOCK_KEY, {}) };
}

// מחזירה מוצר יחד עם המלאי העדכני שלו
function withCurrentStock(product, stockTable) {
  return { ...product, stock: { ...(stockTable[product.id] || product.stock) } };
}

/* ---------- בקשות קריאה ---------- */

async function fetchProducts() {
  await wait(400);
  const stockTable = getStockTable();
  return PRODUCTS.map((product) => withCurrentStock(product, stockTable));
}

async function fetchProduct(productId) {
  await wait(300);
  const product = PRODUCTS.find((item) => item.id === productId);
  return product ? withCurrentStock(product, getStockTable()) : null;
}

/* ---------- שליחת הזמנה ---------- */

/*
 * מקבלת { requestId, customer, items } ומחזירה אחת מהתשובות:
 * { ok: true, order }
 * { ok: false, reason: "INVALID_DATA" | "EMPTY_CART" | "OUT_OF_STOCK" | "PRICE_CHANGED", ... }
 * אם אין חיבור לרשת – נזרקת שגיאה (כמו fetch שנכשל).
 */
async function submitOrder(request) {
  await wait(900);

  if (!navigator.onLine) {
    throw new Error("NETWORK_ERROR");
  }

  const orders = readJson(ORDERS_KEY, []);

  // ניסיון חוזר של אותה הזמנה (למשל אחרי תקלת חיבור) – מחזירים את ההזמנה הקיימת ולא יוצרים כפילות
  const existingOrder = orders.find((order) => order.requestId === request.requestId);
  if (existingOrder) {
    return { ok: true, order: existingOrder };
  }

  // בדיקה חוזרת של הנתונים: השרת לא סומך על הבדיקה שנעשתה בדפדפן
  const fieldErrors = validateCustomer(request.customer);
  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, reason: "INVALID_DATA", fieldErrors };
  }
  if (!Array.isArray(request.items) || request.items.length === 0) {
    return { ok: false, reason: "EMPTY_CART" };
  }

  const stockTable = getStockTable();
  const stockProblems = [];
  const priceChanges = [];
  const orderItems = [];

  request.items.forEach((item) => {
    const product = PRODUCTS.find((p) => p.id === item.productId);
    const available = product ? (stockTable[product.id] || {})[item.size] || 0 : 0;
    const quantityIsValid = Number.isInteger(item.quantity) && item.quantity >= 1;

    if (!product || !quantityIsValid || item.quantity > available) {
      stockProblems.push({
        productId: item.productId,
        name: product ? product.name : "מוצר שאינו קיים",
        size: item.size,
        available
      });
      return;
    }

    // המחיר נלקח מהנתונים של השרת ולא מהדפדפן
    if (item.price !== product.price) {
      priceChanges.push({
        productId: product.id,
        size: item.size,
        name: product.name,
        oldPrice: item.price,
        newPrice: product.price
      });
    }

    orderItems.push({
      productId: product.id,
      name: product.name,
      size: item.size,
      quantity: item.quantity,
      unitPrice: product.price,
      lineTotal: product.price * item.quantity
    });
  });

  if (stockProblems.length > 0) {
    return { ok: false, reason: "OUT_OF_STOCK", items: stockProblems };
  }
  if (priceChanges.length > 0) {
    return { ok: false, reason: "PRICE_CHANGED", changes: priceChanges };
  }

  // שמירת ההזמנה ועדכון המלאי מתבצעים יחד, כך שלא נשמרת הזמנה חלקית
  orderItems.forEach((item) => {
    stockTable[item.productId][item.size] -= item.quantity;
  });

  const order = {
    orderNumber: "MF-" + (1001 + orders.length),
    requestId: request.requestId,
    customer: { ...request.customer, phone: normalizePhone(request.customer.phone) },
    items: orderItems,
    total: orderItems.reduce((sum, item) => sum + item.lineTotal, 0),
    createdAt: new Date().toISOString()
  };

  orders.push(order);
  writeJson(STOCK_KEY, stockTable);
  writeJson(ORDERS_KEY, orders);

  return { ok: true, order };
}
