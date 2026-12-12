/*
 * data.js – נתוני דמה של הקולקציה.
 * בחלק ג' הנתונים האלה יגיעו מבסיס הנתונים דרך השרת.
 * stock = כמות במלאי לכל מידה (0 = המידה אזלה).
 */

const SIZES = ["S", "M", "L", "XL"];

const PRODUCTS = [
  {
    id: "classic-black",
    name: "חולצת MFKDT שחורה",
    description: "חולצת כותנה קלאסית בגזרה רחבה, עם הדפס הלוגו על החזה. מתאימה ליום־יום ולאחרי האימון.",
    price: 129,
    image: "images/shirts/shirt-black.svg",
    stock: { S: 6, M: 10, L: 8, XL: 4 }
  },
  {
    id: "classic-white",
    name: "חולצת MFKDT לבנה",
    description: "חולצה לבנה מכותנה רכה עם הדפס שחור. נשארת נקייה ונעימה גם אחרי הרבה כביסות.",
    price: 129,
    image: "images/shirts/shirt-white.svg",
    stock: { S: 5, M: 7, L: 7, XL: 3 }
  },
  {
    id: "olive-field",
    name: "חולצת שטח זית",
    description: "גוון זית בהשראת המדים, בד עבה ונושם. החולצה הרשמית של הקולקציה החדשה.",
    price: 139,
    image: "images/shirts/shirt-olive.svg",
    stock: { S: 0, M: 6, L: 5, XL: 2 }
  },
  {
    id: "desert-sand",
    name: "חולצת מדבר בצבע חול",
    description: "צבע החול של הנגב, בגזרה רחבה ונוחה. נראית טוב עם ג'ינס ועם מכנסי דגמ\"ח.",
    price: 129,
    image: "images/shirts/shirt-sand.svg",
    stock: { S: 3, M: 5, L: 0, XL: 2 }
  },
  {
    id: "heather-gray",
    name: "חולצת אפור מלאנז'",
    description: "אפור מלאנז' רך עם הדפס כהה. חולצה בסיסית שמתאימה כמעט לכל דבר.",
    price: 119,
    image: "images/shirts/shirt-gray.svg",
    stock: { S: 4, M: 8, L: 6, XL: 5 }
  },
  {
    id: "night-navy",
    name: "חולצת לילה כחולה",
    description: "כחול כהה בהשראת שמירות הלילה. בד מעט עבה יותר, מתאים גם לערבים קרירים.",
    price: 139,
    image: "images/shirts/shirt-navy.svg",
    stock: { S: 2, M: 4, L: 4, XL: 1 }
  },
  {
    id: "bordeaux-limited",
    name: "חולצת בורדו – מהדורה מוגבלת",
    description: "מהדורה מוגבלת לסיום הקורס, בכמות קטנה בלבד.",
    price: 149,
    image: "images/shirts/shirt-bordeaux.svg",
    stock: { S: 0, M: 0, L: 0, XL: 0 }
  },
  {
    id: "cream-oversize",
    name: "חולצת אוברסייז בצבע שמנת",
    description: "גזרת אוברסייז בצבע שמנת עם הדפס כהה. מומלץ לבחור את המידה הרגילה שלך.",
    price: 149,
    image: "images/shirts/shirt-cream.svg",
    stock: { S: 3, M: 6, L: 6, XL: 3 }
  }
];
