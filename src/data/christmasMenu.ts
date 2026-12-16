import { CuisineProduct } from './cuisineProducts';

export interface ChristmasMenuVariant {
  id: string;
  label: string;
  price: number; // In Naira
}

export interface ChristmasMenuItem {
  id: string;
  name: string;
  subtitle?: string;
  description: string;
  section: string;
  subSection?: string;
  price: number | null; // In Naira; null = Price on Request
  servesLabel?: string;
  variants?: ChristmasMenuVariant[];
  optionPrompt?: string;
  featured?: boolean;
  image?: string;
}

export interface ShowcaseSlide {
  id: string;
  menuItemId: string;
  badge: string;
  title: string;
  subtitle: string;
  priceLabel: string;
  image: string;
  isRealXquisitePhoto: boolean;
}

export const CHRISTMAS_SHOWCASE_SLIDES: ShowcaseSlide[] = [
  {
    id: 'slide-turkey',
    menuItemId: 'xmas-dinde-de-noel',
    badge: 'The Christmas Centerpiece',
    title: 'Dinde de Noël',
    subtitle: 'Slow-roasted French Christmas turkey with roast potatoes, steamed vegetables, corn on the cob, pigs in a blanket, stuffing & condiments.',
    priceLabel: '₦650,000 · Serves 10',
    image: '/xquisite-christmas/christmas-table-hero.jpg',
    isRealXquisitePhoto: false
  },
  {
    id: 'slide-lamb-prawns',
    menuItemId: 'xmas-lamb-jumbo-prawns',
    badge: 'Xquisite Kitchen · Signature Main',
    title: 'Lamb n Jumbo Prawns',
    subtitle: 'Tender lamb and jumbo prawns served with creamy potato gratin and seasonal vegetables.',
    priceLabel: '₦350,000 · Serves 10',
    image: '/xquisite-food/lamb-potato-gratin.jpg',
    isRealXquisitePhoto: true
  },
  {
    id: 'slide-leg-of-lamb',
    menuItemId: 'xmas-leg-of-lamb',
    badge: 'Xquisite Kitchen · Festive Roast',
    title: 'Slow-Roasted Leg of Lamb',
    subtitle: 'Succulent bone-in leg of lamb with festive trimmings, roast potatoes, steamed vegetables & rich sauce.',
    priceLabel: '₦600,000 · Serves 10',
    image: '/xquisite-food/braised-lamb-roast-veg.jpg',
    isRealXquisitePhoto: true
  },
  {
    id: 'slide-jollof',
    menuItemId: 'xmas-festive-jollof-rice',
    badge: 'Xquisite Kitchen · Festive Classics',
    title: 'Festive Jollof & Xquisite Special Fried Rice',
    subtitle: 'Authentic smoky party Jollof and Xquisite Special Fried Rice prepared fresh for your Christmas gathering.',
    priceLabel: 'From ₦45,000 · Serves 10',
    image: '/xquisite-food/jollof-fried-rice-platter.jpg',
    isRealXquisitePhoto: true
  },
  {
    id: 'slide-ayamashe',
    menuItemId: 'xmas-ayamashe-ofada-rice',
    badge: 'Xquisite Kitchen · Nigerian Heritage',
    title: 'Ayamashe n Ofada Rice',
    subtitle: 'Locally grown Ofada rice paired with deeply spiced designer Ayamashe stew and fried fish.',
    priceLabel: '₦140,000 · Serves 10',
    image: '/xquisite-food/ofada-ayamashe.jpg',
    isRealXquisitePhoto: true
  },
  {
    id: 'slide-crumble',
    menuItemId: 'xmas-apple-blackberry-crumble',
    badge: 'Xquisite Kitchen · Festive Dessert',
    title: 'Apple & Blackberry Crumble',
    subtitle: 'Warm baked festive crumble served with rich homemade custard.',
    priceLabel: '₦85,000 · Serves 10',
    image: '/xquisite-food/apple-blackberry-crumble.jpg',
    isRealXquisitePhoto: true
  },
  {
    id: 'slide-peppersoup',
    menuItemId: 'xmas-goat-meat-pepper-soup',
    badge: 'Xquisite Kitchen · Warm Starter',
    title: 'Goat Meat Pepper Soup',
    subtitle: 'Tender goat meat simmered in Xquisite’s aromatic, warmly spiced traditional pepper broth.',
    priceLabel: '₦75,000 · Serves 10',
    image: '/xquisite-food/goat-meat-pepper-soup.jpg',
    isRealXquisitePhoto: true
  }
];

export const CHRISTMAS_MENU_SECTIONS = [
  'The Christmas Table',
  'Extras',
  'Starters & Accompaniments',
  'Signature Mains',
  'Rice, Swallows & Sides',
  'A Few Festive Extras',
  'Vegetarian',
  'Staff Menu',
  "Kids' Menu",
  'Desserts'
] as const;

export const XQUISITE_CHRISTMAS_MENU: ChristmasMenuItem[] = [
  // THE CHRISTMAS TABLE
  {
    id: 'xmas-dinde-de-noel',
    name: 'Dinde de Noël',
    subtitle: 'Christmas turkey imported from France',
    description:
      'Slow-roasted turkey served with festive trimmings including roast potatoes, steamed vegetables, corn on the cob, pigs in a blanket, stuffing and condiments.',
    section: 'The Christmas Table',
    price: 650000,
    servesLabel: 'Serves 10',
    featured: true,
    image: '/xquisite-christmas/christmas-table-hero.jpg'
  },
  {
    id: 'xmas-adie-odun',
    name: 'Adìẹ Ọdún',
    subtitle: 'Festive roast chicken',
    description:
      'Two whole roast chickens served with festive trimmings including roast potatoes, steamed vegetables, corn on the cob, pigs in a blanket, stuffing and condiments.',
    section: 'The Christmas Table',
    price: 600000,
    servesLabel: 'Serves 10',
    featured: true,
    image: '/xquisite-dishes/adie-odun.jpg'
  },
  {
    id: 'xmas-leg-of-lamb',
    name: 'Slow-Roasted Leg of Lamb',
    description:
      'Succulent bone-in leg of lamb served with festive trimmings including roast potatoes, steamed vegetables, corn on the cob, pigs in a blanket, stuffing and condiments.',
    section: 'The Christmas Table',
    price: 600000,
    servesLabel: 'Serves 10',
    featured: true,
    image: '/xquisite-food/braised-lamb-roast-veg.jpg'
  },

  // EXTRAS
  {
    id: 'xmas-steamed-vegetables',
    name: 'Steamed Vegetables',
    description: 'Bell peppers, broccoli, carrots and corn.',
    section: 'Extras',
    price: 55000,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/steamed-vegetables.jpg'
  },
  {
    id: 'xmas-pigs-in-a-blanket',
    name: 'Pigs in a Blanket',
    description: 'Festive sausages wrapped in crisp pastry/bacon trimmings.',
    section: 'Extras',
    price: 55000,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/pigs-in-a-blanket.jpg'
  },
  {
    id: 'xmas-gravy',
    name: 'Gravy',
    description: 'Rich savoury festive roast gravy.',
    section: 'Extras',
    price: 25000,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/gravy.jpg'
  },
  {
    id: 'xmas-pepper-sauce',
    name: 'Pepper Sauce',
    description: 'Xquisite signature spiced pepper sauce.',
    section: 'Extras',
    price: 15000,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/pepper-sauce.jpg'
  },

  // STARTERS & ACCOMPANIMENTS
  {
    id: 'xmas-brioche-butter',
    name: 'Brioche & Butter',
    description: 'Freshly baked, buttery brioche. Basket of 10 rolls.',
    section: 'Starters & Accompaniments',
    price: 15000,
    servesLabel: 'Basket of 10 rolls',
    image: '/xquisite-dishes/brioche-butter.jpg'
  },
  {
    id: 'xmas-goat-meat-pepper-soup',
    name: 'Goat Meat Pepper Soup',
    description: 'Tender goat meat in a warmly spiced pepper broth.',
    section: 'Starters & Accompaniments',
    price: 75000,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/goat-meat-pepper-soup.jpg'
  },
  {
    id: 'xmas-prawn-tempura',
    name: 'Prawn Tempura',
    description: 'Plump prawns in a light, crisp golden coating.',
    section: 'Starters & Accompaniments',
    price: 95000,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/prawn-tempura.jpg'
  },
  {
    id: 'xmas-chicken-satay',
    name: 'Chicken Satay',
    description: 'Tender chicken skewers in a fragrant, savoury marinade.',
    section: 'Starters & Accompaniments',
    price: 45000,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/chicken-satay.jpg'
  },
  {
    id: 'xmas-salt-pepper-mini-spare-ribs',
    name: 'Salt & Pepper Mini Spare Ribs',
    description: 'Tender mini ribs with a crisp, delicately seasoned exterior.',
    section: 'Starters & Accompaniments',
    price: 55000,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/salt-pepper-mini-spare-ribs.jpg'
  },
  {
    id: 'xmas-prawn-mayo',
    name: 'Prawn Mayo',
    description: 'Delivered chilled, ready to fry at home.',
    section: 'Starters & Accompaniments',
    price: null,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/prawn-mayo.jpg'
  },
  {
    id: 'xmas-chicken-spring-roll',
    name: 'Chicken Spring Roll',
    description: 'Delivered chilled, ready to fry at home.',
    section: 'Starters & Accompaniments',
    price: null,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/chicken-spring-roll.jpg'
  },

  // SIGNATURE MAINS
  {
    id: 'xmas-lamb-jumbo-prawns',
    name: 'Lamb n Jumbo Prawns',
    description: 'Tender lamb and jumbo prawns with creamy potato gratin and seasonal vegetables.',
    section: 'Signature Mains',
    price: 350000,
    servesLabel: 'Serves 10',
    featured: true,
    image: '/xquisite-food/lamb-potato-gratin.jpg'
  },
  {
    id: 'xmas-quarter-slow-roasted-chicken',
    name: 'Quarter Slow-Roasted Chicken',
    description: 'Slow-roasted chicken with Xquisite Fried Rice and rich gravy.',
    section: 'Signature Mains',
    price: 150000,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/quarter-slow-roasted-chicken.jpg'
  },
  {
    id: 'xmas-ayamashe-ofada-rice',
    name: 'Ayamashe n Ofada Rice',
    description: 'Deeply spiced Ayamashe with Ofada rice and fried fish.',
    section: 'Signature Mains',
    price: 140000,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/ofada-ayamashe.jpg'
  },
  {
    id: 'xmas-efo-riro-pounded-yam',
    name: 'Efo Riro n Pounded Yam',
    description: 'Simmered with assorted meats and traditional seasoning.',
    section: 'Signature Mains',
    price: 57000,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/efo-riro-pounded-yam.jpg'
  },
  {
    id: 'xmas-efo-elegusi-pounded-yam',
    name: 'Efo Elegusi n Pounded Yam',
    description: 'Richly seasoned melon seed, cooked with spinach and traditional spices.',
    section: 'Signature Mains',
    price: 57000,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/efo-elegusi-pounded-yam.jpg'
  },

  // RICE, SWALLOWS & SIDES
  {
    id: 'xmas-festive-jollof-rice',
    name: 'Festive Jollof Rice',
    description: 'Signature Xquisite festive party Jollof rice.',
    section: 'Rice, Swallows & Sides',
    subSection: 'Rice & Swallows',
    price: 45000,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/jollof-fried-rice-platter.jpg'
  },
  {
    id: 'xmas-special-fried-rice',
    name: 'Xquisite Special Fried Rice',
    description: 'Festive house special fried rice with rich garnishes.',
    section: 'Rice, Swallows & Sides',
    subSection: 'Rice & Swallows',
    price: 85000,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/chinese-fried-rice.jpg'
  },
  {
    id: 'xmas-coconut-fried-rice',
    name: 'Special Coconut Fried Rice',
    description: 'Fragrant special coconut fried rice.',
    section: 'Rice, Swallows & Sides',
    subSection: 'Rice & Swallows',
    price: 65000,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/special-coconut-fried-rice.jpg'
  },
  {
    id: 'xmas-pounded-yam',
    name: 'Pounded Yam',
    description: 'Smooth freshly prepared pounded yam.',
    section: 'Rice, Swallows & Sides',
    subSection: 'Rice & Swallows',
    price: 12000,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/pounded-yam.jpg'
  },
  {
    id: 'xmas-plantain',
    name: 'Plantain',
    description: 'Sweet golden fried plantain.',
    section: 'Rice, Swallows & Sides',
    subSection: 'Sides',
    price: 12000,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/fried-plantain.jpg'
  },
  {
    id: 'xmas-meatballs',
    name: 'Meatballs',
    description: 'Savoury seasoned meatballs.',
    section: 'Rice, Swallows & Sides',
    subSection: 'Sides',
    price: null,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/meatballs.jpg'
  },
  {
    id: 'xmas-moi-moi',
    name: 'Moi Moi',
    description: 'Choice of egg or fish.',
    section: 'Rice, Swallows & Sides',
    subSection: 'Sides',
    price: 12000,
    servesLabel: 'Serves 10',
    optionPrompt: 'Specify egg or fish in order notes',
    image: '/xquisite-dishes/moi-moi.jpg'
  },

  // A FEW FESTIVE EXTRAS
  {
    id: 'xmas-peppered-snails',
    name: 'Peppered Jumbo Snails',
    description: 'Tender snails in a richly spiced pepper sauce. Available in Jumbo (₦120k), Medium (₦95k), or Small (₦65k).',
    section: 'A Few Festive Extras',
    price: 120000,
    servesLabel: 'Serves 10',
    variants: [
      { id: 'jumbo', label: 'Jumbo', price: 120000 },
      { id: 'medium', label: 'Medium', price: 95000 },
      { id: 'small', label: 'Small', price: 65000 }
    ],
    image: '/xquisite-dishes/peppered-jumbo-snails.jpg'
  },
  {
    id: 'xmas-goatmeat-kebab',
    name: 'Goatmeat Kebab',
    description: 'Flame-grilled, delicately spiced goatmeat skewers.',
    section: 'A Few Festive Extras',
    price: 65000,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/goatmeat-kebab.jpg'
  },
  {
    id: 'xmas-eja-osan',
    name: 'Eja Osan',
    description: 'Delicately roasted.',
    section: 'A Few Festive Extras',
    price: 150000,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/eja-osan.jpg'
  },
  {
    id: 'xmas-prawn-sauce',
    name: 'Prawn Sauce',
    description: 'Richly spiced festive prawn sauce.',
    section: 'A Few Festive Extras',
    price: 65000,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/prawn-sauce.jpg'
  },

  // VEGETARIAN
  {
    id: 'xmas-steamed-efo-riro',
    name: 'Steamed Efo Riro (Vegetarian)',
    description: 'With mushrooms.',
    section: 'Vegetarian',
    price: null,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/steamed-efo-riro-veg.jpg'
  },
  {
    id: 'xmas-stir-fried-cabbage',
    name: 'Stir-Fried Cabbage',
    description: 'With peppers, carrots and onions.',
    section: 'Vegetarian',
    price: null,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/stir-fried-cabbage.jpg'
  },
  {
    id: 'xmas-veg-stir-fried-noodles',
    name: 'Vegetable Stir-Fried Noodles',
    description: 'With diced peppers, carrots and spring onions (with boiled egg if desired).',
    section: 'Vegetarian',
    price: 65000,
    servesLabel: 'Serves 10',
    optionPrompt: 'Mention if you want boiled egg included',
    image: '/xquisite-food/noodles-fried-rice-prawns.jpg'
  },
  {
    id: 'xmas-caesar-salad',
    name: 'Caesar Salad',
    description: 'Crisp classic Caesar salad.',
    section: 'Vegetarian',
    price: 65000,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/caesar-salad.jpg'
  },
  {
    id: 'xmas-butternut-squash-soup',
    name: 'Butternut Squash Soup',
    description: 'Velvety roasted butternut squash soup.',
    section: 'Vegetarian',
    price: null,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/butternut-squash-soup.jpg'
  },
  {
    id: 'xmas-mushroom-leek-pie',
    name: 'Individual Mushroom & Leek Pie',
    description: 'Made with sautéed mushrooms and sweet, tender leeks in a creamy sauce.',
    section: 'Vegetarian',
    price: null,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/mushroom-leek-pie.jpg'
  },

  // STAFF MENU
  {
    id: 'xmas-staff-local-jollof',
    name: 'Local Jollof Rice (Staff Menu)',
    description: 'Hearty party-style local Jollof rice.',
    section: 'Staff Menu',
    price: 35000,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/local-jollof-rice.jpg'
  },
  {
    id: 'xmas-staff-stewed-chicken',
    name: 'Stewed Chicken (Staff Menu)',
    description: 'Tender chicken simmered in rich tomato stew.',
    section: 'Staff Menu',
    price: 35000,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/stewed-chicken.jpg'
  },
  {
    id: 'xmas-staff-peppered-turkey',
    name: 'Peppered Turkey (Staff Menu)',
    description: 'Spiced peppered turkey.',
    section: 'Staff Menu',
    price: 45000,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/peppered-turkey.jpg'
  },
  {
    id: 'xmas-staff-beef-stew-pomo',
    name: 'Beef Stew with Pomo & Egg (Staff Menu)',
    description: 'Rich beef stew with pomo and boiled eggs.',
    section: 'Staff Menu',
    price: 45000,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/beef-stew-pomo-egg.jpg'
  },

  // KIDS' MENU
  {
    id: 'xmas-kids-chicken-wings',
    name: 'Chicken Wings (Kids)',
    description: 'Kid-friendly savoury chicken wings.',
    section: "Kids' Menu",
    price: 25000,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/chicken-wings.jpg'
  },
  {
    id: 'xmas-kids-corn-on-the-cob',
    name: 'Corn on the Cob (Kids)',
    description: 'Sweet buttered corn on the cob.',
    section: "Kids' Menu",
    price: null,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/corn-on-the-cob.jpg'
  },
  {
    id: 'xmas-kids-jollof-rice',
    name: 'Jollof Rice (Kids)',
    description: 'Mild festive Jollof rice for kids.',
    section: "Kids' Menu",
    price: 45000,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/kids-jollof-rice.jpg'
  },
  {
    id: 'xmas-kids-mini-chicken-pies',
    name: 'Mini Chicken Pies',
    description: 'Flaky golden mini chicken pies.',
    section: "Kids' Menu",
    price: 18000,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/mini-chicken-pies.jpg'
  },
  {
    id: 'xmas-kids-micro-mini-drumsticks',
    name: 'Micro-Mini Drumsticks',
    description: 'Bite-sized festive chicken drumsticks.',
    section: "Kids' Menu",
    price: 25000,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/micro-mini-drumsticks.jpg'
  },
  {
    id: 'xmas-kids-french-fries',
    name: 'French Fries (Kids)',
    description: 'Crispy golden french fries.',
    section: "Kids' Menu",
    price: null,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/french-fries.jpg'
  },
  {
    id: 'xmas-kids-bbq-spare-ribs',
    name: 'BBQ Spare Ribs (Kids)',
    description: 'Glazed tender BBQ spare ribs.',
    section: "Kids' Menu",
    price: null,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/bbq-spare-ribs.jpg'
  },
  {
    id: 'xmas-kids-sweet-sour-chicken',
    name: 'Sweet and Sour Chicken (Kids)',
    description: 'Crispy chicken in tangy sweet and sour glaze.',
    section: "Kids' Menu",
    price: null,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/sweet-and-sour-chicken.jpg'
  },
  {
    id: 'xmas-kids-mongolian-beef',
    name: 'Mongolian Beef (Kids)',
    description: 'Tender savoury Mongolian beef strips.',
    section: "Kids' Menu",
    price: null,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/mongolian-beef.jpg'
  },
  {
    id: 'xmas-kids-cupcakes',
    name: 'Festive Cupcakes',
    description: 'Freshly frosted festive cupcakes.',
    section: "Kids' Menu",
    price: 55000,
    servesLabel: 'Serves 10',
    image: '/xquisite-dishes/festive-cupcakes.jpg'
  },

  // DESSERTS
  {
    id: 'xmas-apple-blackberry-crumble',
    name: 'Apple & Blackberry Crumble',
    description: 'Served with homemade custard.',
    section: 'Desserts',
    price: 85000,
    servesLabel: 'Serves 10',
    featured: true,
    image: '/xquisite-food/apple-blackberry-crumble.jpg'
  },
  {
    id: 'xmas-chocolate-indulgence-cake',
    name: 'Chocolate Indulgence Cake (10")',
    description: 'Rich chocolate cake served with velvety chocolate sauce.',
    section: 'Desserts',
    price: 95000,
    servesLabel: '10 inches · Serves 10',
    featured: true,
    image: '/xquisite-dishes/chocolate-indulgence-cake.jpg'
  },
  {
    id: 'xmas-strawberry-gateau',
    name: 'Strawberry Gateau (8")',
    description: 'Fresh layered festive strawberry gateau.',
    section: 'Desserts',
    price: 120000,
    servesLabel: '8 inches · Serves 10',
    featured: true,
    image: '/xquisite-dishes/strawberry-gateau.jpg'
  },
  {
    id: 'xmas-pineapple-upside-down-cake',
    name: 'Pineapple Upside-Down Cake (10")',
    description: 'Caramelized pineapple cake served with homemade custard.',
    section: 'Desserts',
    price: 85000,
    servesLabel: '10 inches · Serves 10',
    image: '/xquisite-dishes/pineapple-upside-down-cake.jpg'
  }
];

/**
 * Exact dish-matched food photo resolver for any menu item name across the app (Brochure, MenuCard, etc.)
 */
export const resolveXquisiteFoodImage = (name: string, category?: string): string => {
  const n = `${name || ''} ${category || ''}`.toLowerCase();
  if (n.includes('dinde') || (n.includes('christmas') && n.includes('turkey'))) return '/xquisite-christmas/christmas-table-hero.jpg';
  if (n.includes('adìẹ') || n.includes('adie')) return '/xquisite-dishes/adie-odun.jpg';
  if (n.includes('pigs in a blanket')) return '/xquisite-dishes/pigs-in-a-blanket.jpg';
  if (n.includes('brioche')) return '/xquisite-dishes/brioche-butter.jpg';
  if (n.includes('gravy')) return '/xquisite-dishes/gravy.jpg';
  if (n.includes('pepper sauce')) return '/xquisite-dishes/pepper-sauce.jpg';
  if (n.includes('corn on the cob')) return '/xquisite-dishes/corn-on-the-cob.jpg';
  if (n.includes('french fries')) return '/xquisite-dishes/french-fries.jpg';
  if (n.includes('caesar')) return '/xquisite-dishes/caesar-salad.jpg';
  if (n.includes('butternut')) return '/xquisite-dishes/butternut-squash-soup.jpg';
  if (n.includes('mushroom') && n.includes('pie')) return '/xquisite-dishes/mushroom-leek-pie.jpg';
  if (n.includes('mini chicken pie') || n.includes('meat pie')) return '/xquisite-dishes/mini-chicken-pies.jpg';
  if (n.includes('prawn tempura')) return '/xquisite-dishes/prawn-tempura.jpg';
  if (n.includes('prawn mayo')) return '/xquisite-dishes/prawn-mayo.jpg';
  if (n.includes('prawn sauce')) return '/xquisite-dishes/prawn-sauce.jpg';
  if (n.includes('spring roll')) return '/xquisite-dishes/chicken-spring-roll.jpg';
  if (n.includes('satay')) return '/xquisite-dishes/chicken-satay.jpg';
  if (n.includes('salt') && n.includes('rib')) return '/xquisite-dishes/salt-pepper-mini-spare-ribs.jpg';
  if (n.includes('bbq') && n.includes('rib')) return '/xquisite-dishes/bbq-spare-ribs.jpg';
  if (n.includes('sweet') && n.includes('sour')) return '/xquisite-dishes/sweet-and-sour-chicken.jpg';
  if (n.includes('mongolian')) return '/xquisite-dishes/mongolian-beef.jpg';
  if (n.includes('cupcake')) return '/xquisite-dishes/festive-cupcakes.jpg';
  if (n.includes('strawberry') && n.includes('gateau')) return '/xquisite-dishes/strawberry-gateau.jpg';
  if (n.includes('pineapple')) return '/xquisite-dishes/pineapple-upside-down-cake.jpg';
  if (n.includes('chocolate')) return '/xquisite-dishes/chocolate-indulgence-cake.jpg';
  if (n.includes('crumble')) return '/xquisite-food/apple-blackberry-crumble.jpg';
  if (n.includes('snail')) return '/xquisite-dishes/peppered-jumbo-snails.jpg';
  if (n.includes('kebab')) return '/xquisite-dishes/goatmeat-kebab.jpg';
  if (n.includes('eja osan')) return '/xquisite-dishes/eja-osan.jpg';
  if (n.includes('moi moi') || n.includes('moin moin')) return '/xquisite-dishes/moi-moi.jpg';
  if (n.includes('meatball')) return '/xquisite-dishes/meatballs.jpg';
  if (n.includes('pounded yam') && !n.includes('efo')) return '/xquisite-dishes/pounded-yam.jpg';
  if (n.includes('elegusi') || n.includes('egusi')) return '/xquisite-dishes/efo-elegusi-pounded-yam.jpg';
  if (n.includes('steamed efo') || (n.includes('efo') && n.includes('mushroom'))) return '/xquisite-dishes/steamed-efo-riro-veg.jpg';
  if (n.includes('efo')) return '/xquisite-food/efo-riro-pounded-yam.jpg';
  if (n.includes('cabbage')) return '/xquisite-dishes/stir-fried-cabbage.jpg';
  if (n.includes('steamed veg')) return '/xquisite-dishes/steamed-vegetables.jpg';
  if (n.includes('coconut')) return '/xquisite-dishes/special-coconut-fried-rice.jpg';
  if (n.includes('peppered turkey')) return '/xquisite-dishes/peppered-turkey.jpg';
  if (n.includes('stewed chicken')) return '/xquisite-dishes/stewed-chicken.jpg';
  if (n.includes('pomo') || n.includes('beef stew')) return '/xquisite-dishes/beef-stew-pomo-egg.jpg';
  if (n.includes('chicken wing')) return '/xquisite-dishes/chicken-wings.jpg';
  if (n.includes('drumstick')) return '/xquisite-dishes/micro-mini-drumsticks.jpg';
  if (n.includes('quarter') && n.includes('chicken')) return '/xquisite-dishes/quarter-slow-roasted-chicken.jpg';
  if (n.includes('goat') && n.includes('pepper soup')) return '/xquisite-food/goat-meat-pepper-soup.jpg';
  if (n.includes('fish') && n.includes('pepper soup')) return '/xquisite-food/fish-pepper-soup.jpg';
  if (n.includes('chicken') && n.includes('pepper soup')) return '/xquisite-food/chicken-pepper-soup.jpg';
  if (n.includes('ofada') || n.includes('ayamashe') || n.includes('ayamase')) return '/xquisite-food/ofada-ayamashe.jpg';
  if (n.includes('ewa')) return '/xquisite-food/ewa-agoyin-plantain.jpg';
  if (n.includes('plantain')) return '/xquisite-dishes/fried-plantain.jpg';
  if (n.includes('yam pottage')) return '/xquisite-food/yam-pottage-fish.jpg';
  if (n.includes('salmon')) return '/xquisite-food/grilled-salmon-veg.jpg';
  if (n.includes('shrimp')) return '/xquisite-food/shrimp-cocktail.jpg';
  if (n.includes('fettuccine') || n.includes('pasta')) return '/xquisite-food/creamy-prawn-pasta.jpg';
  if (n.includes('noodle')) return '/xquisite-food/noodles-fried-rice-prawns.jpg';
  if (n.includes('chinese') || n.includes('special fried')) return '/xquisite-food/chinese-fried-rice.jpg';
  if (n.includes('local jollof')) return '/xquisite-dishes/local-jollof-rice.jpg';
  if (n.includes('jollof')) return '/xquisite-food/jollof-fried-rice-platter.jpg';
  if (n.includes('salad')) return '/xquisite-food/vegetable-salad-display.jpg';
  if (n.includes('oxtail') || n.includes('leg of lamb')) return '/xquisite-food/braised-lamb-roast-veg.jpg';
  if (n.includes('lamb') || n.includes('gratin')) return '/xquisite-food/lamb-potato-gratin.jpg';
  if (n.includes('chicken')) return '/xquisite-food/roast-chicken-trimmings.jpg';
  return '/xquisite-food/jollof-fried-rice-platter.jpg';
};

/**
 * Flattened CuisineProduct list of every priced Christmas Menu item (including all size variants)
 * for instant selection in StandardOrderModal, ManualInvoiceModal, and WaveInvoiceModal.
 */
export const CHRISTMAS_CUISINE_PRODUCTS: CuisineProduct[] = XQUISITE_CHRISTMAS_MENU.flatMap((item) => {
  if (item.variants && item.variants.length > 0) {
    return item.variants.map((v) => ({
      name: `${item.name} (${v.label}) [Christmas Menu]`,
      price: v.price,
      category: `Christmas · ${item.section}`,
      minPortions: 1,
      unit: item.servesLabel || 'Dish (Serves 10)'
    }));
  }
  return [
    {
      name: `${item.name} [Christmas Menu]`,
      price: item.price ?? 0,
      category: `Christmas · ${item.section}`,
      minPortions: 1,
      unit: item.servesLabel || 'Dish (Serves 10)'
    }
  ];
});
