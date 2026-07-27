const spriteForIndex = (index) => {
  if (index < 16) return { image: "/menu/menu-burgers-sandwiches.jpg", imageCell: index, imageGrid: [4, 4] };
  if (index < 32) return { image: "/menu/menu-pasta-pizza-fries.jpg", imageCell: index - 16, imageGrid: [4, 4] };
  if (index < 48) return { image: "/menu/menu-sides-wraps.jpg", imageCell: index - 32, imageGrid: [4, 4] };
  if (index < 64) return { image: "/menu/menu-drinks-coffee.jpg", imageCell: index - 48, imageGrid: [4, 4] };
  return { image: "/menu/menu-hot-coffee.jpg", imageCell: index - 64, imageGrid: [2, 1] };
};

const rawMenu = [
  ["aloo-patty", "Aloo Patty Burger", "Burger", 40], ["veg-burger", "Veg Burger", "Burger", 50],
  ["spicy-burger", "Spicy Burger", "Burger", 70], ["cheesy-burger", "Cheesy Burger", "Burger", 70],
  ["paneer-burger", "Paneer Burger", "Burger", 80, true], ["spicy-paneer-burger", "Spicy Paneer Burger", "Burger", 90],
  ["mushroom-burger", "Mushroom Burger", "Burger", 90], ["cafe-special-burger", "Cafe Chaliye Special Burger", "Burger", 100, true],
  ["veg-sandwich", "Veg Sandwich", "Sandwich", 70], ["cheesy-sandwich", "Cheesy Sandwich", "Sandwich", 80],
  ["paneer-sandwich", "Paneer Sandwich", "Sandwich", 90], ["mushroom-sandwich", "Mushroom Sandwich", "Sandwich", 90],
  ["pasta-sandwich", "Pasta Sandwich", "Sandwich", 100], ["cafe-special-sandwich", "Cafe Chaliye Special Sandwich", "Sandwich", 120, true],
  ["red-pasta", "Red Sauce Pasta", "Pasta", 90], ["white-pasta", "White Sauce Pasta", "Pasta", 90],
  ["zesty-pasta", "Zesty Pasta", "Pasta", 100], ["tandoori-pasta", "Tandoori Pasta", "Pasta", 100],
  ["mix-pasta", "Mix Sauce Pasta", "Pasta", 110, true], ["makhani-pasta", "Makhani Pasta", "Pasta", 110],
  ["classic-pizza", "Classic Pizza", "Pizza", 140, true], ["farm-fresh-pizza", "Farm Fresh Pizza", "Pizza", 180],
  ["achari-pizza", "Achari Pizza", "Pizza", 180], ["veg-loaded-pizza", "Veg Loaded Pizza", "Pizza", 180],
  ["tandoori-paneer-pizza", "Tandoori Paneer Pizza", "Pizza", 200, true], ["veggie-lover-pizza", "Veggie Lover Pizza", "Pizza", 200],
  ["spicy-gold-pizza", "Spicy Gold Pizza", "Pizza", 200], ["special-loaded-pizza", "Special Loaded Pizza", "Pizza", 200],
  ["supreme-pizza", "Supreme Pizza", "Pizza", 230, true], ["normal-fries", "Classic French Fries", "Fries", 80],
  ["masala-fries", "Masala Fries", "Fries", 100], ["peri-peri-fries", "Peri Peri Fries", "Fries", 100, true],
  ["cheesy-fries", "Cheesy Fries", "Fries", 110], ["loaded-fries", "Loaded Fries", "Fries", 110],
  ["garlic-pops", "Garlic Pops", "Sides", 110], ["paneer-popcorn", "Paneer Popcorn", "Sides", 150, true],
  ["veg-wrap", "Veg Wrap", "Wraps", 80], ["cheesy-wrap", "Cheesy Wrap", "Wraps", 100],
  ["paneer-wrap", "Paneer Wrap", "Wraps", 100], ["spicy-paneer-wrap", "Spicy Paneer Wrap", "Wraps", 110],
  ["special-loaded-wrap", "Special Loaded Wrap", "Wraps", 140, true], ["taco", "Taco", "Sides", 70],
  ["plain-garlic-bread", "Plain Garlic Bread", "Sides", 100], ["stuffed-garlic-bread", "Stuffed Garlic Bread", "Sides", 130, true],
  ["calzone", "Calzone", "Sides", 130], ["veg-parcel", "Veg Parcel", "Sides", 40],
  ["paneer-parcel", "Paneer Parcel", "Sides", 50, true], ["khulad-pizza", "Khulad Pizza", "Sides", 140, true],
  ["vanilla-shake", "Vanilla Shake", "Beverages", 100], ["chocolate-shake", "Chocolate Shake", "Beverages", 100, true],
  ["kitkat-shake", "KitKat Shake", "Beverages", 120], ["strawberry-shake", "Strawberry Shake", "Beverages", 130],
  ["oreo-shake", "Oreo Shake", "Beverages", 130], ["bubblegum-shake", "Bubble Gum Shake", "Beverages", 140],
  ["mint-mojito", "Mint Mojito", "Beverages", 70], ["green-apple-mojito", "Green Apple Mojito", "Beverages", 90],
  ["blue-curacao", "Blue Curacao Mojito", "Beverages", 90], ["kala-khatta", "Kala Khatta Mojito", "Beverages", 100],
  ["plain-cold-coffee", "Plain Cold Coffee", "Coffee", 90], ["strong-cold-coffee", "Strong Cold Coffee", "Coffee", 100],
  ["choco-cold-coffee", "Chocolate Cold Coffee", "Coffee", 100], ["hazelnut-cold-coffee", "Hazelnut Cold Coffee", "Coffee", 130, true],
  ["caramel-cold-coffee", "Caramel Cold Coffee", "Coffee", 130], ["hot-coffee", "Classic Hot Coffee", "Coffee", 50],
  ["hazelnut-hot-coffee", "Hazelnut Hot Coffee", "Coffee", 80], ["caramel-hot-coffee", "Caramel Hot Coffee", "Coffee", 80],
];

module.exports = rawMenu.map(([slug, name, category, price, popular], index) => ({
  slug,
  name,
  category,
  price,
  popular: Boolean(popular),
  available: true,
  ...spriteForIndex(index),
  description: `Freshly prepared ${name.toLowerCase()} with Cafe Chaliye's signature vegetarian flavours.`,
}));
