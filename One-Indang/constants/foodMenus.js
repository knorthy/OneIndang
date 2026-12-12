// Menus shown in the app (names, descriptions, photos, prices). The server keeps its own price list
// (OneIndang-Backend/supabase/seed.sql, generated from this file) and charges from that.
const img = {
  chickenjoy: require('../assets/images/foods/chickenjoy.webp'),
  spaghetti: require('../assets/images/foods/spaghetti.webp'),
  yumburger: require('../assets/images/foods/yumburger.webp'),
  hotdog: require('../assets/images/foods/hotdog.webp'),
  pie: require('../assets/images/foods/pie.webp'),
  bucket: require('../assets/images/foods/bucket.webp'),
  coke: require('../assets/images/foods/coke.webp'),
  buchi: require('../assets/images/foods/buchi.webp'),
  siomai: require('../assets/images/foods/siomai.webp'),
  coffee: require('../assets/images/foods/coffee.webp'),
  macchiato: require('../assets/images/foods/macchiato.webp'),
  tea: require('../assets/images/foods/tea.webp'),
  salad: require('../assets/images/foods/salad.webp'),
  adobo: require('../assets/images/foods/adobo.webp'),
  inasal: require('../assets/images/foods/inasal.webp'),
  milktea: require('../assets/images/foods/milktea.webp'),
  bulalo: require('../assets/images/foods/bulalo.webp'),
};

export const FOOD_MENUS = {
  // Jollibee Indang
  '1': [
    { id: 'j1', category: 'Chicken', name: 'Chickenjoy - 1pc w/ Rice', desc: 'Crispy, juicy fried chicken with steamed rice.', price: 99, img: img.chickenjoy },
    { id: 'j7', category: 'Group Meals', name: 'Chickenjoy Bucket (6pcs)', desc: 'Six pieces of Chickenjoy to share.', price: 499, img: img.bucket },
    { id: 'j2', category: 'Pasta', name: 'Jolly Spaghetti', desc: 'Sweet-style spaghetti with hotdog and cheese.', price: 60, img: img.spaghetti },
    { id: 'j3', category: 'Burgers & Sandwiches', name: 'Yumburger', desc: 'Classic beef burger with signature dressing.', price: 45, img: img.yumburger },
    { id: 'j4', category: 'Burgers & Sandwiches', name: 'Cheesy Yumburger', desc: 'Yumburger with a slice of melted cheese.', price: 65, img: img.yumburger },
    { id: 'j5', category: 'Burgers & Sandwiches', name: 'Jolly Hotdog', desc: 'Juicy hotdog in a toasted bun.', price: 85, img: img.hotdog },
    { id: 'j6', category: 'Desserts', name: 'Peach Mango Pie', desc: 'Crisp pastry with a warm peach-mango filling.', price: 48, img: img.pie },
    { id: 'j8', category: 'Drinks', name: 'Coke Regular', desc: 'Ice-cold Coca-Cola.', price: 35, img: img.coke },
  ],
  // Siglo Farm Café
  '2': [
    { id: 's1', category: 'Coffee', name: 'Barako Brew', desc: 'Strong, locally grown Batangas barako.', price: 120, img: img.coffee },
    { id: 's2', category: 'Coffee', name: 'Iced Caramel Macchiato', desc: 'Espresso, milk and caramel over ice.', price: 150, img: img.macchiato },
    { id: 's5', category: 'Tea', name: 'Fresh Herbal Tea (Tarragon)', desc: 'Brewed from herbs grown on the farm.', price: 90, img: img.tea },
    { id: 's3', category: 'Mains', name: 'Siglo Salad', desc: 'Garden greens picked the same day.', price: 220, img: img.salad },
    { id: 's4', category: 'Mains', name: 'Chicken Adobo w/ Red Rice', desc: 'Home-style adobo served with red rice.', price: 280, img: img.adobo },
  ],
  // Celyns Inasal
  '3': [
    { id: 'c1', category: 'Inasal', name: 'Paa (Leg) w/ Unli Rice', desc: 'Smoky grilled chicken leg with unlimited rice.', price: 135, img: img.inasal },
    { id: 'c2', category: 'Inasal', name: 'Pecho (Breast) w/ Unli Rice', desc: 'Grilled chicken breast with unlimited rice.', price: 145, img: img.inasal },
    { id: 'c3', category: 'Sides', name: 'Siomai (4pcs)', desc: 'Steamed pork siomai.', price: 45, img: img.siomai },
    { id: 'c4', category: 'Drinks', name: 'Coke Regular', desc: 'Ice-cold Coca-Cola.', price: 35, img: img.coke },
    { id: 'c5', category: 'Desserts', name: 'Buchi (2pcs)', desc: 'Fried glutinous rice balls with sweet filling.', price: 40, img: img.buchi },
  ],
  // Indang Town Milk Tea
  '4': [
    { id: 'm1', category: 'Milk Tea', name: 'Pearl Milk Tea (Large)', desc: 'Classic milk tea with chewy pearls.', price: 95, img: img.milktea },
    { id: 'm2', category: 'Milk Tea', name: 'Pearl Milk Tea (Medium)', desc: 'Classic milk tea with chewy pearls.', price: 75, img: img.milktea },
    { id: 'm3', category: 'Snacks', name: 'Siomai (4pcs)', desc: 'Steamed pork siomai.', price: 45, img: img.siomai },
    { id: 'm4', category: 'Snacks', name: 'Buchi (2pcs)', desc: 'Fried glutinous rice balls with sweet filling.', price: 40, img: img.buchi },
  ],
  // Kusina ni Lolo
  '5': [
    { id: 'k1', category: 'Soup', name: 'Special Bulalo (Good for 3)', desc: 'Beef shank and marrow in a slow-cooked broth.', price: 650, img: img.bulalo },
    { id: 'k2', category: 'Ulam', name: 'Chicken Adobo', desc: 'Chicken stewed in soy sauce, vinegar and garlic.', price: 220, img: img.adobo },
    { id: 'k3', category: 'Drinks', name: 'Coke Regular', desc: 'Ice-cold Coca-Cola.', price: 35, img: img.coke },
    { id: 'k4', category: 'Desserts', name: 'Buchi (2pcs)', desc: 'Fried glutinous rice balls with sweet filling.', price: 40, img: img.buchi },
  ],
};

// Add-ons offered in the basket. Seeded for every restaurant under category 'Add-ons'.
export const UPSELL_ITEMS = [
  { id: 'u1', name: 'Siomai (4pcs)', price: 45, img: img.siomai, qty: 1 },
  { id: 'u2', name: 'Coke Regular', price: 35, img: img.coke, qty: 1 },
  { id: 'u3', name: 'Buchi (2pcs)', price: 40, img: img.buchi, qty: 1 },
];
