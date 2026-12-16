import { CuisineProduct } from './cuisineProducts';

export const PREDEFINED_BAKERY_PRODUCTS: CuisineProduct[] = [
    // WEDDING CAKES
    { name: '3-Tier Luxury Wedding Cake', price: 150000, category: 'Wedding Cakes', minPortions: 1 },
    { name: '2-Tier Classic Wedding Cake', price: 85000, category: 'Wedding Cakes', minPortions: 1 },
    { name: 'Traditional Engagement Cake', price: 65000, category: 'Wedding Cakes', minPortions: 1 },
    { name: 'Pillar Wedding Cake', price: 120000, category: 'Wedding Cakes', minPortions: 1 },

    // BIRTHDAY CAKES
    { name: 'Character Theme Cake (7")', price: 45000, category: 'Birthday Cakes', minPortions: 1 },
    { name: 'Whipped Cream Celebration Cake', price: 25000, category: 'Birthday Cakes', minPortions: 1 },
    { name: 'Luxury Fondant Birthday Cake', price: 55000, category: 'Birthday Cakes', minPortions: 1 },

    // CUPCAKES & SWEETS
    { name: 'Box of 12 Gourmet Cupcakes', price: 18000, category: 'Cupcakes & Sweets', minPortions: 1 },
    { name: 'Assorted Brownies Box (9pcs)', price: 15000, category: 'Cupcakes & Sweets', minPortions: 1 },
    { name: 'Mini Tartlet Box (12pcs)', price: 12000, category: 'Cupcakes & Sweets', minPortions: 1 },

    // SPECIALS
    { name: 'Fruit Cake Loaf (Premium)', price: 15000, category: 'Specials', minPortions: 1 },
    { name: 'Sponge Cake Bundle', price: 12000, category: 'Specials', minPortions: 1 },
    { name: 'Custom Cake Topper', price: 3500, category: 'Specials', minPortions: 1 },

    // CHRISTMAS DESSERTS & FESTIVE BAKES
    { name: 'Apple & Blackberry Crumble [Christmas Menu]', price: 85000, category: 'Christmas · Desserts', minPortions: 1, unit: 'Serves 10' },
    { name: 'Chocolate Indulgence Cake (10") [Christmas Menu]', price: 95000, category: 'Christmas · Desserts', minPortions: 1, unit: '10 inches' },
    { name: 'Strawberry Gateau (8") [Christmas Menu]', price: 120000, category: 'Christmas · Desserts', minPortions: 1, unit: '8 inches' },
    { name: 'Pineapple Upside-Down Cake (10") [Christmas Menu]', price: 85000, category: 'Christmas · Desserts', minPortions: 1, unit: '10 inches' },
    { name: 'Festive Cupcakes [Christmas Menu]', price: 55000, category: 'Christmas · Kids\' Menu', minPortions: 1, unit: 'Serves 10' },
    { name: 'Brioche & Butter [Christmas Menu]', price: 15000, category: 'Christmas · Starters', minPortions: 1, unit: 'Basket of 10 rolls' }
];
