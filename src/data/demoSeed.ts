// Campus Crave 2.0 — Fictional RGIPT Demo Seed Data
// Clearly labeled as fictional/simulated demo data for hackathon/pilot demonstration.

export interface SeedHostel {
  id: string;
  name: string;
  blockCode: string;
  dropPoint: string;
}

export interface SeedMenuItem {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  isVeg: boolean;
  isAvailable: boolean;
  prepTime: number;
  popular?: boolean;
}

export interface SeedOffer {
  id: string;
  restaurantId: string;
  title: string;
  promoCode: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  minOrder: number;
  maxDiscount: number | null;
  groupOnly: boolean;
  isDemo: boolean;
}

export interface SeedRestaurant {
  id: string;
  name: string;
  cuisine: string;
  description: string;
  rating: number;
  deliveryTimeMins: number;
  costForOne: number;
  address: string;
  upiId: string;
  image: string;
  isOpen: boolean;
  isSimulatedDemo: true;
  offerBanner: string;
  items: SeedMenuItem[];
  offers: SeedOffer[];
}

export interface SeedStudentProfile {
  id: string;
  name: string;
  email: string;
  hostel: string;
  rollNumber: string;
  course: string;
}

export const DEMO_CAMPUS = {
  id: '11111111-1111-1111-1111-111111111111',
  name: 'Rajiv Gandhi Institute of Petroleum Technology (RGIPT)',
  shortCode: 'RGIPT',
  city: 'Jais, Amethi',
};

export const DEMO_HOSTELS: SeedHostel[] = [
  { id: 'h-a', name: 'Hostel A', blockCode: 'A-BLOCK', dropPoint: 'Main Porch / Guard Desk' },
  { id: 'h-b', name: 'Hostel B', blockCode: 'B-BLOCK', dropPoint: 'Common Room Entrance' },
  { id: 'h-c', name: 'Hostel C', blockCode: 'C-BLOCK', dropPoint: 'Ground Floor Lobby' },
  { id: 'h-d', name: 'Hostel D', blockCode: 'D-BLOCK', dropPoint: 'Main Gate Drop Point' },
  { id: 'h-f', name: 'F-Block', blockCode: 'F-BLOCK', dropPoint: 'F-Block Mess Courtyard' },
];

const IMG = {
  biryani: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=800&q=80',
  pizza: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80',
  burger: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80',
  thali: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&q=80',
  dosa: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=800&q=80',
  noodles: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=800&q=80',
  sandwich: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=800&q=80',
  paneer: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=800&q=80',
  cafe: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800&q=80',
  rolls: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=800&q=80',
  momos: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=800&q=80',
  dessert: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=800&q=80',
};

// 10 Fictional Restaurants with 50+ Menu Items
export const DEMO_RESTAURANTS: SeedRestaurant[] = [
  {
    id: 'r-1',
    name: 'The Biryani House',
    cuisine: 'North Indian · Biryani',
    description: 'Slow-cooked dum biryanis & hostel feast combos near RGIPT Gate.',
    rating: 4.7,
    deliveryTimeMins: 25,
    costForOne: 150,
    address: 'Bahadurpur Market, Near RGIPT Main Gate',
    upiId: 'biryanihouse.rgipt@okaxis',
    image: IMG.biryani,
    isOpen: true,
    isSimulatedDemo: true,
    offerBanner: '15% OFF on group orders above ₹800 (Demo)',
    offers: [
      { id: 'o-1', restaurantId: 'r-1', title: '15% off group feast', promoCode: 'FEAST15', discountType: 'percentage', discountValue: 15, minOrder: 800, maxDiscount: 250, groupOnly: true, isDemo: true },
    ],
    items: [
      { id: 'm-101', restaurantId: 'r-1', name: 'Hyderabadi Chicken Biryani', description: 'Aromatic basmati, tender chicken & mirchi ka salan', price: 189, category: 'Biryani', image: IMG.biryani, isVeg: false, isAvailable: true, prepTime: 20, popular: true },
      { id: 'm-102', restaurantId: 'r-1', name: 'Paneer Dum Biryani', description: 'Charred paneer tikka layered with saffron rice', price: 169, category: 'Biryani', image: IMG.paneer, isVeg: true, isAvailable: true, prepTime: 20, popular: true },
      { id: 'm-103', restaurantId: 'r-1', name: 'Egg Dum Biryani', description: '2 masala eggs with spiced basmati rice', price: 139, category: 'Biryani', image: IMG.biryani, isVeg: false, isAvailable: true, prepTime: 18 },
      { id: 'm-104', restaurantId: 'r-1', name: 'Mini Veg Biryani Bowl', description: 'Pocket-friendly single bowl with raita', price: 99, category: 'Budget Bowls', image: IMG.biryani, isVeg: true, isAvailable: true, prepTime: 15 },
      { id: 'm-105', restaurantId: 'r-1', name: 'Boondi Raita & Salan', description: 'Chilled spiced yoghurt side', price: 39, category: 'Sides', image: IMG.thali, isVeg: true, isAvailable: true, prepTime: 5 },
    ],
  },
  {
    id: 'r-2',
    name: 'Crust & Co.',
    cuisine: 'Pizza · Italian',
    description: 'Hand-stretched campus pizzas, garlic bread & cheesy dips.',
    rating: 4.5,
    deliveryTimeMins: 22,
    costForOne: 180,
    address: 'Jais Station Road, Shop 4',
    upiId: 'crustco.jais@oksbi',
    image: IMG.pizza,
    isOpen: true,
    isSimulatedDemo: true,
    offerBanner: '₹80 OFF on orders above ₹499 (Demo)',
    offers: [
      { id: 'o-2', restaurantId: 'r-2', title: '₹80 off pizza night', promoCode: 'PIZZA80', discountType: 'fixed', discountValue: 80, minOrder: 499, maxDiscount: 80, groupOnly: false, isDemo: true },
    ],
    items: [
      { id: 'm-201', restaurantId: 'r-2', name: 'Farmhouse Veg Pizza', description: 'Bell peppers, sweet corn, olives & mozzarella', price: 229, category: 'Pizza', image: IMG.pizza, isVeg: true, isAvailable: true, prepTime: 20, popular: true },
      { id: 'm-202', restaurantId: 'r-2', name: 'Classic Margherita', description: 'San Marzano tomato sauce, basil & mozzarella', price: 149, category: 'Pizza', image: IMG.pizza, isVeg: true, isAvailable: true, prepTime: 18 },
      { id: 'm-203', restaurantId: 'r-2', name: 'Peppery Chicken Pizza', description: 'Smoked chicken chunks with jalapenos', price: 249, category: 'Pizza', image: IMG.pizza, isVeg: false, isAvailable: true, prepTime: 22 },
      { id: 'm-204', restaurantId: 'r-2', name: 'Cheesy Garlic Bread', description: '4 toasted slices with herb butter & cheese', price: 89, category: 'Sides', image: IMG.sandwich, isVeg: true, isAvailable: true, prepTime: 12 },
      { id: 'm-205', restaurantId: 'r-2', name: 'Pasta Arrabbiata', description: 'Penne tossed in spicy garlic tomato sauce', price: 139, category: 'Pasta', image: IMG.noodles, isVeg: true, isAvailable: true, prepTime: 18 },
    ],
  },
  {
    id: 'r-3',
    name: 'Burger District',
    cuisine: 'Burgers · Fast Food',
    description: 'Crispy smash burgers, loaded fries & thick shakes.',
    rating: 4.4,
    deliveryTimeMins: 18,
    costForOne: 120,
    address: 'RGIPT Crossing, Block B',
    upiId: 'burgerdistrict@okicici',
    image: IMG.burger,
    isOpen: true,
    isSimulatedDemo: true,
    offerBanner: '₹50 OFF above ₹299 (Demo)',
    offers: [
      { id: 'o-3', restaurantId: 'r-3', title: '₹50 off burger combo', promoCode: 'BURGER50', discountType: 'fixed', discountValue: 50, minOrder: 299, maxDiscount: 50, groupOnly: false, isDemo: true },
    ],
    items: [
      { id: 'm-301', restaurantId: 'r-3', name: 'Crispy Aloo Tikki Burger', description: 'Golden herb patty with tangy mint mayo', price: 79, category: 'Budget Burgers', image: IMG.burger, isVeg: true, isAvailable: true, prepTime: 10, popular: true },
      { id: 'm-302', restaurantId: 'r-3', name: 'Double Cheese Veg Burger', description: 'Crispy veggie patty, double cheddar & lettuce', price: 119, category: 'Burgers', image: IMG.burger, isVeg: true, isAvailable: true, prepTime: 12 },
      { id: 'm-303', restaurantId: 'r-3', name: 'Smoky Chicken Zinger', description: 'Crunchy fried chicken fillet with chipotle', price: 159, category: 'Burgers', image: IMG.burger, isVeg: false, isAvailable: true, prepTime: 15, popular: true },
      { id: 'm-304', restaurantId: 'r-3', name: 'Peri Peri Fries', description: 'Crispy fries dusted with spicy peri peri', price: 79, category: 'Sides', image: IMG.sandwich, isVeg: true, isAvailable: true, prepTime: 10 },
      { id: 'm-305', restaurantId: 'r-3', name: 'Oreo Thick Shake', description: 'Creamy vanilla shake blended with Oreo', price: 99, category: 'Beverages', image: IMG.cafe, isVeg: true, isAvailable: true, prepTime: 8 },
    ],
  },
  {
    id: 'r-4',
    name: 'Ghar Ka Khana',
    cuisine: 'Indian · Thalis',
    description: 'Homestyle dal, rotis, paneer bowls & student tiffins.',
    rating: 4.6,
    deliveryTimeMins: 22,
    costForOne: 110,
    address: 'Harbanshganj Road, Near Hostel Gate',
    upiId: 'gharkakhana@ybl',
    image: IMG.thali,
    isOpen: true,
    isSimulatedDemo: true,
    offerBanner: 'Student Thali from ₹99 (Demo)',
    offers: [],
    items: [
      { id: 'm-401', restaurantId: 'r-4', name: 'Student Budget Thali', description: 'Dal tadka, dry sabzi, jeera rice & 3 rotis', price: 99, category: 'Thalis', image: IMG.thali, isVeg: true, isAvailable: true, prepTime: 15, popular: true },
      { id: 'm-402', restaurantId: 'r-4', name: 'Deluxe Paneer Thali', description: 'Paneer butter masala, dal makhani, pulao & 4 rotis', price: 149, category: 'Thalis', image: IMG.thali, isVeg: true, isAvailable: true, prepTime: 18 },
      { id: 'm-403', restaurantId: 'r-4', name: 'Rajma Chawal Bowl', description: 'Slow-simmered rajma with steamed basmati', price: 89, category: 'Budget Bowls', image: IMG.thali, isVeg: true, isAvailable: true, prepTime: 12 },
      { id: 'm-404', restaurantId: 'r-4', name: 'Kadhai Paneer & 2 Naan', description: 'Rich tomato-onion gravy with butter naan', price: 159, category: 'Combos', image: IMG.paneer, isVeg: true, isAvailable: true, prepTime: 20 },
      { id: 'm-405', restaurantId: 'r-4', name: 'Masala Chaas', description: 'Spiced buttermilk with roasted jeera', price: 35, category: 'Drinks', image: IMG.cafe, isVeg: true, isAvailable: true, prepTime: 5 },
    ],
  },
  {
    id: 'r-5',
    name: 'Dosa Junction',
    cuisine: 'South Indian',
    description: 'Crispy dosas, fluffy idlis & filter coffee.',
    rating: 4.5,
    deliveryTimeMins: 20,
    costForOne: 100,
    address: 'Campus Plaza, Shop 2',
    upiId: 'dosajunction@paytm',
    image: IMG.dosa,
    isOpen: true,
    isSimulatedDemo: true,
    offerBanner: '10% OFF on group orders above ₹500 (Demo)',
    offers: [],
    items: [
      { id: 'm-501', restaurantId: 'r-5', name: 'Classic Masala Dosa', description: 'Crispy crepe with spiced potato & coconut chutney', price: 89, category: 'Dosa', image: IMG.dosa, isVeg: true, isAvailable: true, prepTime: 14, popular: true },
      { id: 'm-502', restaurantId: 'r-5', name: 'Mysore Cheese Dosa', description: 'Spicy red chutney & melted cheese', price: 129, category: 'Dosa', image: IMG.dosa, isVeg: true, isAvailable: true, prepTime: 15 },
      { id: 'm-503', restaurantId: 'r-5', name: 'Idli Vada Combo', description: '2 steamed idlis, 1 medu vada & hot sambar', price: 75, category: 'Breakfast', image: IMG.dosa, isVeg: true, isAvailable: true, prepTime: 10 },
      { id: 'm-504', restaurantId: 'r-5', name: 'Onion Uttapam', description: 'Thick rice pancake topped with onions & chillies', price: 99, category: 'Uttapam', image: IMG.dosa, isVeg: true, isAvailable: true, prepTime: 14 },
      { id: 'm-505', restaurantId: 'r-5', name: 'South Indian Filter Coffee', description: 'Strong frothy decoction coffee', price: 45, category: 'Drinks', image: IMG.cafe, isVeg: true, isAvailable: true, prepTime: 5 },
    ],
  },
  {
    id: 'r-6',
    name: 'Wok This Way',
    cuisine: 'Chinese · Asian',
    description: 'Street-style hakka noodles, chilli paneer & fried rice.',
    rating: 4.3,
    deliveryTimeMins: 24,
    costForOne: 150,
    address: 'Jais Main Market, Lane 2',
    upiId: 'wokthisway@okaxis',
    image: IMG.noodles,
    isOpen: true,
    isSimulatedDemo: true,
    offerBanner: '15% OFF on group orders above ₹1,000 (Demo)',
    offers: [],
    items: [
      { id: 'm-601', restaurantId: 'r-6', name: 'Veg Hakka Noodles', description: 'Wok-tossed noodles with crunchy veggies', price: 129, category: 'Noodles', image: IMG.noodles, isVeg: true, isAvailable: true, prepTime: 15, popular: true },
      { id: 'm-602', restaurantId: 'r-6', name: 'Chilli Paneer Dry', description: 'Crispy paneer tossed in spicy soy-garlic sauce', price: 169, category: 'Starters', image: IMG.paneer, isVeg: true, isAvailable: true, prepTime: 16 },
      { id: 'm-603', restaurantId: 'r-6', name: 'Chicken Fried Rice', description: 'Classic wok-fried rice with egg & chicken', price: 159, category: 'Rice', image: IMG.noodles, isVeg: false, isAvailable: true, prepTime: 18 },
      { id: 'm-604', restaurantId: 'r-6', name: 'Veg Manchurian Bowl', description: '4 veg manchurian balls with fried rice', price: 139, category: 'Combos', image: IMG.noodles, isVeg: true, isAvailable: true, prepTime: 16 },
      { id: 'm-605', restaurantId: 'r-6', name: 'Hot & Sour Soup', description: 'Peppery vegetable broth', price: 79, category: 'Soups', image: IMG.noodles, isVeg: true, isAvailable: true, prepTime: 10 },
    ],
  },
  {
    id: 'r-7',
    name: 'Roll Express',
    cuisine: 'Rolls · Wraps',
    description: 'Flaky paratha rolls stuffed for late-night hostel cravings.',
    rating: 4.5,
    deliveryTimeMins: 16,
    costForOne: 100,
    address: 'RGIPT Hostel Road, Stall 7',
    upiId: 'rollexpress@oksbi',
    image: IMG.rolls,
    isOpen: true,
    isSimulatedDemo: true,
    offerBanner: 'Pocket-friendly rolls from ₹79 (Demo)',
    offers: [],
    items: [
      { id: 'm-701', restaurantId: 'r-7', name: 'Paneer Tikka Kathi Roll', description: 'Smoky paneer wrapped in flaky laccha paratha', price: 109, category: 'Rolls', image: IMG.rolls, isVeg: true, isAvailable: true, prepTime: 12, popular: true },
      { id: 'm-702', restaurantId: 'r-7', name: 'Double Egg Roll', description: 'Double egg omelette roll with onions & chaat masala', price: 79, category: 'Budget Rolls', image: IMG.rolls, isVeg: false, isAvailable: true, prepTime: 10 },
      { id: 'm-703', restaurantId: 'r-7', name: 'Chicken Seekh Roll', description: 'Spiced chicken kebab wrapped with mint chutney', price: 139, category: 'Rolls', image: IMG.rolls, isVeg: false, isAvailable: true, prepTime: 14 },
      { id: 'm-704', restaurantId: 'r-7', name: 'Aloo Corn Cheese Roll', description: 'Melted cheese & spiced potato wrap', price: 89, category: 'Rolls', image: IMG.rolls, isVeg: true, isAvailable: true, prepTime: 10 },
      { id: 'm-705', restaurantId: 'r-7', name: 'Mint Lemon Cooler', description: 'Chilled fizzy shikanji', price: 49, category: 'Drinks', image: IMG.cafe, isVeg: true, isAvailable: true, prepTime: 4 },
    ],
  },
  {
    id: 'r-8',
    name: 'Momo Nation',
    cuisine: 'Tibetan · Street Food',
    description: 'Steamed, kurkure & tandoori momos with fiery red chutney.',
    rating: 4.4,
    deliveryTimeMins: 18,
    costForOne: 110,
    address: 'Bahadurpur Chowk',
    upiId: 'momonation@ybl',
    image: IMG.momos,
    isOpen: true,
    isSimulatedDemo: true,
    offerBanner: 'Free momo dip on group orders (Demo)',
    offers: [],
    items: [
      { id: 'm-801', restaurantId: 'r-8', name: 'Steamed Veg Momos (8 pcs)', description: 'Soft dumplings with cabbage, carrot & ginger', price: 79, category: 'Momos', image: IMG.momos, isVeg: true, isAvailable: true, prepTime: 12, popular: true },
      { id: 'm-802', restaurantId: 'r-8', name: 'Kurkure Paneer Momos (6 pcs)', description: 'Crunchy cornflake-coated fried momos', price: 129, category: 'Momos', image: IMG.momos, isVeg: true, isAvailable: true, prepTime: 15 },
      { id: 'm-803', restaurantId: 'r-8', name: 'Tandoori Chicken Momos (6 pcs)', description: 'Charred in tandoor with creamy masala', price: 149, category: 'Momos', image: IMG.momos, isVeg: false, isAvailable: true, prepTime: 16 },
      { id: 'm-804', restaurantId: 'r-8', name: 'Thukpa Noodle Soup', description: 'Warm Tibetan noodle broth', price: 109, category: 'Soups', image: IMG.noodles, isVeg: true, isAvailable: true, prepTime: 14 },
      { id: 'm-805', restaurantId: 'r-8', name: 'Chilli Potato', description: 'Crispy honey-chilli tossed fries', price: 99, category: 'Starters', image: IMG.momos, isVeg: true, isAvailable: true, prepTime: 12 },
    ],
  },
  {
    id: 'r-9',
    name: 'Campus Brews & Bites',
    cuisine: 'Cafe · Sandwiches',
    description: 'Cold coffee, grilled club sandwiches & study-night snacks.',
    rating: 4.6,
    deliveryTimeMins: 15,
    costForOne: 130,
    address: 'RGIPT Academic Block Side Gate',
    upiId: 'campusbrews@okicici',
    image: IMG.cafe,
    isOpen: true,
    isSimulatedDemo: true,
    offerBanner: 'Study-night combo at ₹149 (Demo)',
    offers: [],
    items: [
      { id: 'm-901', restaurantId: 'r-9', name: 'Classic Cold Coffee', description: 'Rich iced espresso blended with vanilla ice cream', price: 79, category: 'Coffee', image: IMG.cafe, isVeg: true, isAvailable: true, prepTime: 6, popular: true },
      { id: 'm-902', restaurantId: 'r-9', name: 'Bombay Veg Grill Sandwich', description: 'Triple-layer toasted sandwich with mint chutney', price: 99, category: 'Sandwiches', image: IMG.sandwich, isVeg: true, isAvailable: true, prepTime: 10 },
      { id: 'm-903', restaurantId: 'r-9', name: 'Paneer Tikka Panini', description: 'Pressed panini with melted mozzarella', price: 139, category: 'Sandwiches', image: IMG.sandwich, isVeg: true, isAvailable: true, prepTime: 12 },
      { id: 'm-904', restaurantId: 'r-9', name: 'Hazelnut Frappe', description: 'Chilled hazelnut coffee topped with choco chips', price: 119, category: 'Coffee', image: IMG.cafe, isVeg: true, isAvailable: true, prepTime: 7 },
      { id: 'm-905', restaurantId: 'r-9', name: 'Maggie Cheese Masala', description: 'Hostel-style soupy masala noodles with cheese', price: 69, category: 'Quick Bites', image: IMG.noodles, isVeg: true, isAvailable: true, prepTime: 8 },
    ],
  },
  {
    id: 'r-10',
    name: 'Sweet Spot Desserts',
    cuisine: 'Desserts · Bakery',
    description: 'Warm brownies, waffles, gulab jamun & celebration cakes.',
    rating: 4.8,
    deliveryTimeMins: 20,
    costForOne: 120,
    address: 'Jais Arcade, Ground Floor',
    upiId: 'sweetspot@paytm',
    image: IMG.dessert,
    isOpen: true,
    isSimulatedDemo: true,
    offerBanner: 'Free brownie on group orders above ₹1,200 (Demo)',
    offers: [],
    items: [
      { id: 'm-1001', restaurantId: 'r-10', name: 'Belgian Chocolate Waffle', description: 'Crisp waffle drizzled with warm dark chocolate', price: 139, category: 'Waffles', image: IMG.dessert, isVeg: true, isAvailable: true, prepTime: 12, popular: true },
      { id: 'm-1002', restaurantId: 'r-10', name: 'Hot Fudge Brownie', description: 'Gooey walnut brownie with chocolate sauce', price: 99, category: 'Brownies', image: IMG.dessert, isVeg: true, isAvailable: true, prepTime: 8 },
      { id: 'm-1003', restaurantId: 'r-10', name: 'Hot Gulab Jamun (3 pcs)', description: 'Soft khoya dumplings in cardamom syrup', price: 69, category: 'Indian Sweets', image: IMG.dessert, isVeg: true, isAvailable: true, prepTime: 6 },
      { id: 'm-1004', restaurantId: 'r-10', name: 'Choco Lava Cup', description: 'Molten chocolate cake served warm', price: 89, category: 'Cakes', image: IMG.dessert, isVeg: true, isAvailable: true, prepTime: 10 },
      { id: 'm-1005', restaurantId: 'r-10', name: 'Blueberry Cheesecake Jar', description: 'Creamy no-bake cheesecake in a travel jar', price: 149, category: 'Jars', image: IMG.dessert, isVeg: true, isAvailable: true, prepTime: 5 },
    ],
  },
];

// 20 Student Demo Profiles across RGIPT Hostels
export const DEMO_STUDENTS: SeedStudentProfile[] = [
  { id: 's-1', name: 'Aarav Sharma', email: 'aarav@rgipt.ac.in', hostel: 'F-Block', rollNumber: '22PE1001', course: 'B.Tech Petroleum' },
  { id: 's-2', name: 'Meera Nair', email: 'meera@rgipt.ac.in', hostel: 'F-Block', rollNumber: '22CS1014', course: 'B.Tech CSE' },
  { id: 's-3', name: 'Kabir Verma', email: 'kabir@rgipt.ac.in', hostel: 'F-Block', rollNumber: '22CH1022', course: 'B.Tech Chemical' },
  { id: 's-4', name: 'Riya Gupta', email: 'riya@rgipt.ac.in', hostel: 'F-Block', rollNumber: '22EC1008', course: 'B.Tech Electronics' },
  { id: 's-5', name: 'Dev Patel', email: 'dev@rgipt.ac.in', hostel: 'F-Block', rollNumber: '22ME1031', course: 'B.Tech Mechanical' },
  { id: 's-6', name: 'Ishita Singh', email: 'ishita@rgipt.ac.in', hostel: 'Hostel A', rollNumber: '23CS1003', course: 'B.Tech CSE' },
  { id: 's-7', name: 'Rohan Kulkarni', email: 'rohan@rgipt.ac.in', hostel: 'Hostel A', rollNumber: '23PE1019', course: 'B.Tech Petroleum' },
  { id: 's-8', name: 'Ananya Das', email: 'ananya@rgipt.ac.in', hostel: 'Hostel B', rollNumber: '23CH1011', course: 'B.Tech Chemical' },
  { id: 's-9', name: 'Vikram Rao', email: 'vikram@rgipt.ac.in', hostel: 'Hostel B', rollNumber: '23IT1027', course: 'B.Tech IT' },
  { id: 's-10', name: 'Sneha Joshi', email: 'sneha@rgipt.ac.in', hostel: 'Hostel B', rollNumber: '23CS1040', course: 'B.Tech CSE' },
  { id: 's-11', name: 'Aditya Mishra', email: 'aditya@rgipt.ac.in', hostel: 'Hostel C', rollNumber: '24PE1005', course: 'B.Tech Petroleum' },
  { id: 's-12', name: 'Priya Menon', email: 'priya@rgipt.ac.in', hostel: 'Hostel C', rollNumber: '24EC1012', course: 'B.Tech Electronics' },
  { id: 's-13', name: 'Siddharth Jain', email: 'siddharth@rgipt.ac.in', hostel: 'Hostel C', rollNumber: '24CH1020', course: 'B.Tech Chemical' },
  { id: 's-14', name: 'Neha Tiwari', email: 'neha@rgipt.ac.in', hostel: 'Hostel D', rollNumber: '24CS1016', course: 'B.Tech CSE' },
  { id: 's-15', name: 'Arjun Kapoor', email: 'arjun@rgipt.ac.in', hostel: 'Hostel D', rollNumber: '24ME1009', course: 'B.Tech Mechanical' },
  { id: 's-16', name: 'Tanvi Roy', email: 'tanvi@rgipt.ac.in', hostel: 'Hostel A', rollNumber: '22IT1015', course: 'B.Tech IT' },
  { id: 's-17', name: 'Karan Malhotra', email: 'karan@rgipt.ac.in', hostel: 'Hostel B', rollNumber: '22PE1044', course: 'B.Tech Petroleum' },
  { id: 's-18', name: 'Pooja Yadav', email: 'pooja@rgipt.ac.in', hostel: 'Hostel C', rollNumber: '23EC1033', course: 'B.Tech Electronics' },
  { id: 's-19', name: 'Nikhil Bansal', email: 'nikhil@rgipt.ac.in', hostel: 'Hostel D', rollNumber: '23ME1018', course: 'B.Tech Mechanical' },
  { id: 's-20', name: 'Hitesh Kumar', email: 'student@rgipt.ac.in', hostel: 'Hostel A', rollNumber: '22CS1001', course: 'B.Tech CSE' },
];

export const ADMIN_ANALYTICS_SERIES = [
  { month: 'Jul', gmv: 42500, orders: 145, groupShare: 28 },
  { month: 'Aug', gmv: 68200, orders: 218, groupShare: 34 },
  { month: 'Sep', gmv: 94800, orders: 295, groupShare: 41 },
  { month: 'Oct', gmv: 128400, orders: 390, groupShare: 48 },
  { month: 'Nov', gmv: 164900, orders: 485, groupShare: 54 },
  { month: 'Dec', gmv: 212500, orders: 612, groupShare: 61 },
];

export const HOSTEL_PERFORMANCE = [
  { hostel: 'F-Block', orders: 184, gmv: 68400, avgGroupSize: 4.6 },
  { hostel: 'Hostel A', orders: 152, gmv: 54200, avgGroupSize: 4.1 },
  { hostel: 'Hostel B', orders: 118, gmv: 41800, avgGroupSize: 3.8 },
  { hostel: 'Hostel C', orders: 92, gmv: 29600, avgGroupSize: 3.5 },
  { hostel: 'Hostel D', orders: 66, gmv: 18500, avgGroupSize: 3.2 },
];
