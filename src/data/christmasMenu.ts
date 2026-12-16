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
    menuItemId: 'xmas-special-fried-rice',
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
    image: '/xquisite-food/roast-chicken-trimmings.jpg'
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
    image: '/xquisite-food/vegetable-salad-display.jpg'
  },
  {
    id: 'xmas-pigs-in-a-blanket',
    name: 'Pigs in a Blanket',
    description: 'Festive sausages wrapped in crisp pastry/bacon trimmings.',
    section: 'Extras',
    price: 55000,
    servesLabel: 'Serves 10',
    image: '/xquisite-christmas/christmas-table-hero.jpg'
  },
  {
    id: 'xmas-gravy',
    name: 'Gravy',
    description: 'Rich savoury festive roast gravy.',
    section: 'Extras',
    price: 25000,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/braised-lamb-roast-veg.jpg'
  },
  {
    id: 'xmas-pepper-sauce',
    name: 'Pepper Sauce',
    description: 'Xquisite signature spiced pepper sauce.',
    section: 'Extras',
    price: 15000,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/ofada-ayamashe.jpg'
  },

  // STARTERS & ACCOMPANIMENTS
  {
    id: 'xmas-brioche-butter',
    name: 'Brioche & Butter',
    description: 'Freshly baked, buttery brioche. Basket of 10 rolls.',
    section: 'Starters & Accompaniments',
    price: 15000,
    servesLabel: 'Basket of 10 rolls',
    image: '/xquisite-christmas/christmas-table-hero.jpg'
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
    image: '/xquisite-food/shrimp-cocktail.jpg'
  },
  {
    id: 'xmas-chicken-satay',
    name: 'Chicken Satay',
    description: 'Tender chicken skewers in a fragrant, savoury marinade.',
    section: 'Starters & Accompaniments',
    price: 45000,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/roast-chicken-trimmings.jpg'
  },
  {
    id: 'xmas-salt-pepper-mini-spare-ribs',
    name: 'Salt & Pepper Mini Spare Ribs',
    description: 'Tender mini ribs with a crisp, delicately seasoned exterior.',
    section: 'Starters & Accompaniments',
    price: 55000,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/braised-lamb-roast-veg.jpg'
  },
  {
    id: 'xmas-prawn-mayo',
    name: 'Prawn Mayo',
    description: 'Delivered chilled, ready to fry at home.',
    section: 'Starters & Accompaniments',
    price: null,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/shrimp-cocktail.jpg'
  },
  {
    id: 'xmas-chicken-spring-roll',
    name: 'Chicken Spring Roll',
    description: 'Delivered chilled, ready to fry at home.',
    section: 'Starters & Accompaniments',
    price: null,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/noodles-fried-rice-prawns.jpg'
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
    image: '/xquisite-food/roast-chicken-trimmings.jpg'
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
    image: '/xquisite-food/efo-riro-pounded-yam.jpg'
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
    image: '/xquisite-food/noodles-fried-rice-prawns.jpg'
  },
  {
    id: 'xmas-pounded-yam',
    name: 'Pounded Yam',
    description: 'Smooth freshly prepared pounded yam.',
    section: 'Rice, Swallows & Sides',
    subSection: 'Rice & Swallows',
    price: 12000,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/efo-riro-pounded-yam.jpg'
  },
  {
    id: 'xmas-plantain',
    name: 'Plantain',
    description: 'Sweet golden fried plantain.',
    section: 'Rice, Swallows & Sides',
    subSection: 'Sides',
    price: 12000,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/ewa-agoyin-plantain.jpg'
  },
  {
    id: 'xmas-meatballs',
    name: 'Meatballs',
    description: 'Savoury seasoned meatballs.',
    section: 'Rice, Swallows & Sides',
    subSection: 'Sides',
    price: null,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/braised-lamb-roast-veg.jpg'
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
    image: '/xquisite-food/jollof-fried-rice-platter.jpg'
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
    image: '/xquisite-food/ofada-ayamashe.jpg'
  },
  {
    id: 'xmas-goatmeat-kebab',
    name: 'Goatmeat Kebab',
    description: 'Flame-grilled, delicately spiced goatmeat skewers.',
    section: 'A Few Festive Extras',
    price: 65000,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/goat-meat-pepper-soup.jpg'
  },
  {
    id: 'xmas-eja-osan',
    name: 'Eja Osan',
    description: 'Delicately roasted.',
    section: 'A Few Festive Extras',
    price: 150000,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/grilled-salmon-veg.jpg'
  },
  {
    id: 'xmas-prawn-sauce',
    name: 'Prawn Sauce',
    description: 'Richly spiced festive prawn sauce.',
    section: 'A Few Festive Extras',
    price: 65000,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/creamy-prawn-pasta.jpg'
  },

  // VEGETARIAN
  {
    id: 'xmas-steamed-efo-riro',
    name: 'Steamed Efo Riro (Vegetarian)',
    description: 'With mushrooms.',
    section: 'Vegetarian',
    price: null,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/efo-riro-pounded-yam.jpg'
  },
  {
    id: 'xmas-stir-fried-cabbage',
    name: 'Stir-Fried Cabbage',
    description: 'With peppers, carrots and onions.',
    section: 'Vegetarian',
    price: null,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/vegetable-salad-display.jpg'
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
    image: '/xquisite-food/vegetable-salad-display.jpg'
  },
  {
    id: 'xmas-butternut-squash-soup',
    name: 'Butternut Squash Soup',
    description: 'Velvety roasted butternut squash soup.',
    section: 'Vegetarian',
    price: null,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/fish-pepper-soup.jpg'
  },
  {
    id: 'xmas-mushroom-leek-pie',
    name: 'Individual Mushroom & Leek Pie',
    description: 'Made with sautéed mushrooms and sweet, tender leeks in a creamy sauce.',
    section: 'Vegetarian',
    price: null,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/apple-blackberry-crumble.jpg'
  },

  // STAFF MENU
  {
    id: 'xmas-staff-local-jollof',
    name: 'Local Jollof Rice (Staff Menu)',
    description: 'Hearty party-style local Jollof rice.',
    section: 'Staff Menu',
    price: 35000,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/jollof-fried-rice-platter.jpg'
  },
  {
    id: 'xmas-staff-stewed-chicken',
    name: 'Stewed Chicken (Staff Menu)',
    description: 'Tender chicken simmered in rich tomato stew.',
    section: 'Staff Menu',
    price: 35000,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/roast-chicken-trimmings.jpg'
  },
  {
    id: 'xmas-staff-peppered-turkey',
    name: 'Peppered Turkey (Staff Menu)',
    description: 'Spiced peppered turkey.',
    section: 'Staff Menu',
    price: 45000,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/chicken-pepper-soup.jpg'
  },
  {
    id: 'xmas-staff-beef-stew-pomo',
    name: 'Beef Stew with Pomo & Egg (Staff Menu)',
    description: 'Rich beef stew with pomo and boiled eggs.',
    section: 'Staff Menu',
    price: 45000,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/yam-pottage-fish.jpg'
  },

  // KIDS' MENU
  {
    id: 'xmas-kids-chicken-wings',
    name: 'Chicken Wings (Kids)',
    description: 'Kid-friendly savoury chicken wings.',
    section: "Kids' Menu",
    price: 25000,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/roast-chicken-trimmings.jpg'
  },
  {
    id: 'xmas-kids-corn-on-the-cob',
    name: 'Corn on the Cob (Kids)',
    description: 'Sweet buttered corn on the cob.',
    section: "Kids' Menu",
    price: null,
    servesLabel: 'Serves 10',
    image: '/xquisite-christmas/christmas-table-hero.jpg'
  },
  {
    id: 'xmas-kids-jollof-rice',
    name: 'Jollof Rice (Kids)',
    description: 'Mild festive Jollof rice for kids.',
    section: "Kids' Menu",
    price: 45000,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/jollof-fried-rice-platter.jpg'
  },
  {
    id: 'xmas-kids-mini-chicken-pies',
    name: 'Mini Chicken Pies',
    description: 'Flaky golden mini chicken pies.',
    section: "Kids' Menu",
    price: 18000,
    servesLabel: 'Serves 10',
    image: '/xquisite-christmas/christmas-desserts-feast.jpg'
  },
  {
    id: 'xmas-kids-micro-mini-drumsticks',
    name: 'Micro-Mini Drumsticks',
    description: 'Bite-sized festive chicken drumsticks.',
    section: "Kids' Menu",
    price: 25000,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/roast-chicken-trimmings.jpg'
  },
  {
    id: 'xmas-kids-french-fries',
    name: 'French Fries (Kids)',
    description: 'Crispy golden french fries.',
    section: "Kids' Menu",
    price: null,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/ewa-agoyin-plantain.jpg'
  },
  {
    id: 'xmas-kids-bbq-spare-ribs',
    name: 'BBQ Spare Ribs (Kids)',
    description: 'Glazed tender BBQ spare ribs.',
    section: "Kids' Menu",
    price: null,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/braised-lamb-roast-veg.jpg'
  },
  {
    id: 'xmas-kids-sweet-sour-chicken',
    name: 'Sweet and Sour Chicken (Kids)',
    description: 'Crispy chicken in tangy sweet and sour glaze.',
    section: "Kids' Menu",
    price: null,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/noodles-fried-rice-prawns.jpg'
  },
  {
    id: 'xmas-kids-mongolian-beef',
    name: 'Mongolian Beef (Kids)',
    description: 'Tender savoury Mongolian beef strips.',
    section: "Kids' Menu",
    price: null,
    servesLabel: 'Serves 10',
    image: '/xquisite-food/chinese-fried-rice.jpg'
  },
  {
    id: 'xmas-kids-cupcakes',
    name: 'Festive Cupcakes',
    description: 'Freshly frosted festive cupcakes.',
    section: "Kids' Menu",
    price: 55000,
    servesLabel: 'Serves 10',
    image: '/xquisite-christmas/christmas-desserts-feast.jpg'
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
    image: '/xquisite-christmas/christmas-desserts-feast.jpg'
  },
  {
    id: 'xmas-strawberry-gateau',
    name: 'Strawberry Gateau (8")',
    description: 'Fresh layered festive strawberry gateau.',
    section: 'Desserts',
    price: 120000,
    servesLabel: '8 inches · Serves 10',
    featured: true,
    image: '/xquisite-christmas/christmas-desserts-feast.jpg'
  },
  {
    id: 'xmas-pineapple-upside-down-cake',
    name: 'Pineapple Upside-Down Cake (10")',
    description: 'Caramelized pineapple cake served with homemade custard.',
    section: 'Desserts',
    price: 85000,
    servesLabel: '10 inches · Serves 10',
    image: '/xquisite-food/apple-blackberry-crumble.jpg'
  }
];

/**
 * Smart Xquisite food photo resolver for any menu item name across the app (Brochure, MenuCard, etc.)
 */
export const resolveXquisiteFoodImage = (name: string, category?: string): string => {
  const n = `${name || ''} ${category || ''}`.toLowerCase();
  if (n.includes('turkey') || n.includes('dinde') || n.includes('pigs in a blanket')) return '/xquisite-christmas/christmas-table-hero.jpg';
  if (n.includes('crumble') || n.includes('pie') || n.includes('pineapple')) return '/xquisite-food/apple-blackberry-crumble.jpg';
  if (n.includes('chocolate') || n.includes('strawberry') || n.includes('gateau') || n.includes('cake') || n.includes('cupcake')) return '/xquisite-christmas/christmas-desserts-feast.jpg';
  if (n.includes('goat') && n.includes('pepper soup')) return '/xquisite-food/goat-meat-pepper-soup.jpg';
  if (n.includes('fish') && n.includes('pepper soup')) return '/xquisite-food/fish-pepper-soup.jpg';
  if (n.includes('chicken') && n.includes('pepper soup')) return '/xquisite-food/chicken-pepper-soup.jpg';
  if (n.includes('efo') || n.includes('poundo') || n.includes('pounded yam') || n.includes('amala')) return '/xquisite-food/efo-riro-pounded-yam.jpg';
  if (n.includes('ofada') || n.includes('ayamashe') || n.includes('ayamase') || n.includes('snail')) return '/xquisite-food/ofada-ayamashe.jpg';
  if (n.includes('ewa') || n.includes('plantain')) return '/xquisite-food/ewa-agoyin-plantain.jpg';
  if (n.includes('yam pottage') || n.includes('stew')) return '/xquisite-food/yam-pottage-fish.jpg';
  if (n.includes('salmon') || n.includes('eja')) return '/xquisite-food/grilled-salmon-veg.jpg';
  if (n.includes('shrimp') || n.includes('tempura') || n.includes('prawn mayo')) return '/xquisite-food/shrimp-cocktail.jpg';
  if (n.includes('fettuccine') || n.includes('pasta') || n.includes('prawn sauce')) return '/xquisite-food/creamy-prawn-pasta.jpg';
  if (n.includes('noodle') || n.includes('coconut') || n.includes('spring roll') || n.includes('sweet and sour')) return '/xquisite-food/noodles-fried-rice-prawns.jpg';
  if (n.includes('chinese') || n.includes('special fried') || n.includes('mongolian')) return '/xquisite-food/chinese-fried-rice.jpg';
  if (n.includes('jollof') || n.includes('moi')) return '/xquisite-food/jollof-fried-rice-platter.jpg';
  if (n.includes('salad') || n.includes('cabbage') || n.includes('vegetable')) return '/xquisite-food/vegetable-salad-display.jpg';
  if (n.includes('oxtail') || n.includes('ribs') || n.includes('leg of lamb') || n.includes('meatball')) return '/xquisite-food/braised-lamb-roast-veg.jpg';
  if (n.includes('lamb') || n.includes('gratin')) return '/xquisite-food/lamb-potato-gratin.jpg';
  if (n.includes('chicken') || n.includes('adìẹ') || n.includes('adie') || n.includes('drumstick') || n.includes('wing')) return '/xquisite-food/roast-chicken-trimmings.jpg';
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
