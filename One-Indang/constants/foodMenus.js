// Sample menus per restaurant, keyed by FOOD_DATA id. `orders` is a sample order count that drives
// the "Popular" row; swap it for a real count from order history when that is wired up.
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
    { id: 'j1', category: 'Chicken', name: 'Chickenjoy - 1pc w/ Rice', desc: 'Crispy, juicy fried chicken with steamed rice.', price: 99, img: img.chickenjoy, orders: 420 },
    { id: 'j7', category: 'Group Meals', name: 'Chickenjoy Bucket (6pcs)', desc: 'Six pieces of Chickenjoy to share.', price: 499, img: img.bucket, orders: 160 },
    { id: 'j2', category: 'Pasta', name: 'Jolly Spaghetti', desc: 'Sweet-style spaghetti with hotdog and cheese.', price: 60, img: img.spaghetti, orders: 310 },
    { id: 'j3', category: 'Burgers & Sandwiches', name: 'Yumburger', desc: 'Classic beef burger with signature dressing.', price: 45, img: img.yumburger, orders: 280 },
    { id: 'j4', category: 'Burgers & Sandwiches', name: 'Cheesy Yumburger', desc: 'Yumburger with a slice of melted cheese.', price: 65, img: img.yumburger, orders: 190 },
    { id: 'j5', category: 'Burgers & Sandwiches', name: 'Jolly Hotdog', desc: 'Juicy hotdog in a toasted bun.', price: 85, img: img.hotdog, orders: 120 },
    { id: 'j6', category: 'Desserts', name: 'Peach Mango Pie', desc: 'Crisp pastry with a warm peach-mango filling.', price: 48, img: img.pie, orders: 240 },
    { id: 'j8', category: 'Drinks', name: 'Coke Regular', desc: 'Ice-cold Coca-Cola.', price: 35, img: img.coke, orders: 200 },
  ],
  // Siglo Farm Café
  '2': [
    { id: 's1', category: 'Coffee', name: 'Barako Brew', desc: 'Strong, locally grown Batangas barako.', price: 120, img: img.coffee, orders: 360 },
    { id: 's2', category: 'Coffee', name: 'Iced Caramel Macchiato', desc: 'Espresso, milk and caramel over ice.', price: 150, img: img.macchiato, orders: 270 },
    { id: 's5', category: 'Tea', name: 'Fresh Herbal Tea (Tarragon)', desc: 'Brewed from herbs grown on the farm.', price: 90, img: img.tea, orders: 110 },
    { id: 's3', category: 'Mains', name: 'Siglo Salad', desc: 'Garden greens picked the same day.', price: 220, img: img.salad, orders: 150 },
    { id: 's4', category: 'Mains', name: 'Chicken Adobo w/ Red Rice', desc: 'Home-style adobo served with red rice.', price: 280, img: img.adobo, orders: 230 },
  ],
  // Celyns Inasal
  '3': [
    { id: 'c1', category: 'Inasal', name: 'Paa (Leg) w/ Unli Rice', desc: 'Smoky grilled chicken leg with unlimited rice.', price: 135, img: img.inasal, orders: 390 },
    { id: 'c2', category: 'Inasal', name: 'Pecho (Breast) w/ Unli Rice', desc: 'Grilled chicken breast with unlimited rice.', price: 145, img: img.inasal, orders: 260 },
    { id: 'c3', category: 'Sides', name: 'Siomai (4pcs)', desc: 'Steamed pork siomai.', price: 45, img: img.siomai, orders: 140 },
    { id: 'c4', category: 'Drinks', name: 'Coke Regular', desc: 'Ice-cold Coca-Cola.', price: 35, img: img.coke, orders: 180 },
    { id: 'c5', category: 'Desserts', name: 'Buchi (2pcs)', desc: 'Fried glutinous rice balls with sweet filling.', price: 40, img: img.buchi, orders: 90 },
  ],
  // Indang Town Milk Tea
  '4': [
    { id: 'm1', category: 'Milk Tea', name: 'Pearl Milk Tea (Large)', desc: 'Classic milk tea with chewy pearls.', price: 95, img: img.milktea, orders: 450 },
    { id: 'm2', category: 'Milk Tea', name: 'Pearl Milk Tea (Medium)', desc: 'Classic milk tea with chewy pearls.', price: 75, img: img.milktea, orders: 300 },
    { id: 'm3', category: 'Snacks', name: 'Siomai (4pcs)', desc: 'Steamed pork siomai.', price: 45, img: img.siomai, orders: 170 },
    { id: 'm4', category: 'Snacks', name: 'Buchi (2pcs)', desc: 'Fried glutinous rice balls with sweet filling.', price: 40, img: img.buchi, orders: 130 },
  ],
  // Kusina ni Lolo
  '5': [
    { id: 'k1', category: 'Soup', name: 'Special Bulalo (Good for 3)', desc: 'Beef shank and marrow in a slow-cooked broth.', price: 650, img: img.bulalo, orders: 280 },
    { id: 'k2', category: 'Ulam', name: 'Chicken Adobo', desc: 'Chicken stewed in soy sauce, vinegar and garlic.', price: 220, img: img.adobo, orders: 210 },
    { id: 'k3', category: 'Drinks', name: 'Coke Regular', desc: 'Ice-cold Coca-Cola.', price: 35, img: img.coke, orders: 120 },
    { id: 'k4', category: 'Desserts', name: 'Buchi (2pcs)', desc: 'Fried glutinous rice balls with sweet filling.', price: 40, img: img.buchi, orders: 70 },
  ],
};

// Sample reviews, keyed like FOOD_MENUS.
export const FOOD_REVIEWS = {
  '1': [
    { id: 'r1', user: 'Marco D.', date: '2 days ago', rating: 5, comment: 'Chickenjoy was hot and crispy when it arrived.' },
    { id: 'r2', user: 'Anna L.', date: '1 week ago', rating: 4, comment: 'Quick service even at lunch. Spaghetti was a bit cold.' },
  ],
  '2': [
    { id: 'r1', user: 'Joyce P.', date: '3 days ago', rating: 5, comment: 'The barako is strong and smooth. Lovely place to stay a while.' },
    { id: 'r2', user: 'Rafael C.', date: '2 weeks ago', rating: 5, comment: 'Fresh salad and a very friendly staff.' },
  ],
  '3': [
    { id: 'r1', user: 'Ken M.', date: '4 days ago', rating: 5, comment: 'Unli rice is worth it. Smoky, well-seasoned chicken.' },
    { id: 'r2', user: 'Bea S.', date: '2 weeks ago', rating: 4, comment: 'Good value. It gets busy around noon.' },
  ],
  '4': [
    { id: 'r1', user: 'Lia T.', date: '1 day ago', rating: 5, comment: 'Plenty of pearls and not too sweet.' },
    { id: 'r2', user: 'Paolo G.', date: '5 days ago', rating: 4, comment: 'Great after class. A bit of a wait at 4pm.' },
  ],
  '5': [
    { id: 'r1', user: 'Nene R.', date: '1 week ago', rating: 5, comment: 'The bulalo is the best in Indang. Good for the whole family.' },
    { id: 'r2', user: 'Tomas V.', date: '3 weeks ago', rating: 4, comment: 'Big servings and the broth is rich.' },
  ],
};
