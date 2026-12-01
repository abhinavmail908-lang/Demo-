import heroDemoRestoImg from '../assets/images/hero_demo_resto_1796128287954.jpg';
import aboutDemoRestoImg from '../assets/images/about_demo_resto_1796128288429.jpg';
import dishAlfredoPastaImg from '../assets/images/dish_alfredo_pasta_1796128289538.jpg';
import dishMargheritaPizzaImg from '../assets/images/dish_margherita_pizza_1796128290571.jpg';
import dishCrispyBurgerImg from '../assets/images/dish_crispy_burger_1796128291452.jpg';
import dishChocolateBrownieImg from '../assets/images/dish_chocolate_brownie_1796128292319.jpg';

export type MenuCategory =
  | 'All'
  | 'Starters'
  | 'Main Course'
  | 'Pizza'
  | 'Burgers'
  | 'Desserts'
  | 'Beverages';

export type DishIllustrationId =
  | 'cold-coffee'
  | 'lime-soda'
  | 'paneer-tikka'
  | 'veg-biryani';

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'All'>;
  price: number;
  priceFormatted: string;
  shortDescription: string;
  fullDescription: string;
  ingredients: string[];
  prepTime: string;
  dietary: 'Vegetarian';
  servingNote: string;
  image?: string;
  illustrationId?: DishIllustrationId;
  featured?: boolean;
  isDemo: true;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Ambience' | 'Culinary' | 'Desserts' | 'Dining';
  caption: string;
  image: string;
  alt: string;
  spanClass?: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  visitContext: string;
  rating: number;
  demoLabel: string;
}

export interface HighlightItem {
  id: string;
  title: string;
  subtitle: string;
  icon: 'leaf' | 'chef' | 'sparkles' | 'users';
}

export interface SocialLinkItem {
  id: 'instagram' | 'facebook' | 'x';
  label: string;
  url: string; // Empty string indicates unconfigured demo state
}

export const RESTAURANT_CONFIG = {
  brand: {
    name: 'Demo Resto',
    tagline: 'Good Food. Great Moments.',
    category: 'Restaurant & Café',
    description:
      'Discover delicious food, a welcoming atmosphere and unforgettable moments at Demo Resto. From freshly prepared meals to delightful desserts, every visit is a celebration of great taste.',
    shortDescription:
      'A fictional restaurant & café showcase celebrating warm hospitality, freshly prepared plates, and inviting evening ambience.',
    demoDisclaimer: 'Demo website — fictional restaurant information.',
    copyrightYear: 2026,
  },

  contact: {
    addressLine1: 'Main Market Road, Civil Lines',
    addressLine2: 'Azamgarh, Uttar Pradesh 276001, India',
    fullAddress: 'Main Market Road, Civil Lines, Azamgarh, Uttar Pradesh 276001, India',
    phone: '+91 90000 00000',
    phoneHref: 'tel:+919000000000',
    email: 'hello@demoresto.example',
    emailHref: 'mailto:hello@demoresto.example',
    openingHoursLabel: 'Monday to Sunday',
    openingHoursTime: '11:00 AM – 10:00 PM',
    openingHoursFull: 'Monday to Sunday: 11:00 AM – 10:00 PM',
  },

  hero: {
    kicker: 'Welcome to Demo Resto',
    headlineLine1: 'Good Food,',
    headlineLine2: 'Great Moments.',
    description: 'Delicious food, beautiful ambience and unforgettable moments.',
    primaryCta: 'Explore Our Menu',
    secondaryCta: 'Discover Our Restaurant',
    backgroundImage: heroDemoRestoImg,
    backgroundAlt:
      'Warm evening interior of Demo Resto featuring golden pendant lighting, walnut dining tables, and candlelit seating',
  },

  highlights: [
    {
      id: 'fresh-ingredients',
      title: 'Fresh Ingredients',
      subtitle: 'Seasonal produce prepared daily',
      icon: 'leaf',
    },
    {
      id: 'expert-chefs',
      title: 'Expert Chefs',
      subtitle: 'Crafted with culinary precision',
      icon: 'chef',
    },
    {
      id: 'premium-ambience',
      title: 'Premium Ambience',
      subtitle: 'Warm lighting & refined comfort',
      icon: 'sparkles',
    },
    {
      id: 'family-friendly',
      title: 'Family Friendly',
      subtitle: 'Welcoming tables for every gathering',
      icon: 'users',
    },
  ] as HighlightItem[],

  about: {
    kicker: 'About Us',
    heading: 'A Place Where Every Meal Feels Special',
    description:
      'At Demo Resto, we believe great food brings people together. Enjoy delicious meals, a relaxing atmosphere and memorable moments with friends and family.',
    extendedStory: [
      'Conceived as a modern neighborhood dining room and café, Demo Resto pairs comforting classics with attentive hospitality. Our kitchen focuses on balanced flavors—from wood-fired sourdough pizzas and velvety pastas to aromatic Indian platters and house-baked desserts.',
      'Whether you are stopping by for a chilled mid-afternoon coffee or gathering over a candlelit family dinner, every detail—from the warm walnut tables to the soft golden lighting—is designed to make you feel right at home. (Fictional demo story for showcase purposes.)',
    ],
    ctaLabel: 'Discover Our Story',
    image: aboutDemoRestoImg,
    imageAlt:
      'Warmly lit oak dining table at Demo Resto arranged with stoneware dishes, brass cutlery, and glassware',
    decorativeCaption: 'Fictional Culinary Concept · Restaurant & Café',
    features: [
      {
        title: 'Delicious Cuisine',
        detail: 'Balanced comfort dishes & café classics',
      },
      {
        title: 'Cozy Ambience',
        detail: 'Golden lighting & unhurried seating',
      },
      {
        title: 'Great Company',
        detail: 'Spaces built for friends & family',
      },
    ],
  },

  menuCategories: [
    'All',
    'Starters',
    'Main Course',
    'Pizza',
    'Burgers',
    'Desserts',
    'Beverages',
  ] as MenuCategory[],

  menuItems: [
    {
      id: 'creamy-alfredo-pasta',
      name: 'Creamy Alfredo Pasta',
      category: 'Main Course',
      price: 249,
      priceFormatted: '₹249',
      shortDescription:
        'Silky fettuccine tossed in slow-simmered parmesan cream, roasted garlic, and cracked black pepper.',
      fullDescription:
        'Al dente fettuccine ribbons folded into our velvety house Alfredo sauce made with aged cheese, sweet cream, and gently sautéed garlic. Finished with shaved parmesan curls, freshly cracked Tellicherry pepper, and garden parsley.',
      ingredients: ['Fettuccine Pasta', 'Parmesan Cream', 'Roasted Garlic', 'Cracked Pepper', 'Fresh Parsley'],
      prepTime: '18 mins (Demo)',
      dietary: 'Vegetarian',
      servingNote: 'Served warm in stoneware bowl · Fictional demo menu item',
      image: dishAlfredoPastaImg,
      featured: true,
      isDemo: true,
    },
    {
      id: 'classic-margherita-pizza',
      name: 'Classic Margherita Pizza',
      category: 'Pizza',
      price: 299,
      priceFormatted: '₹299',
      shortDescription:
        'Blistered hand-stretched crust topped with vine tomato sauce, bubbling mozzarella, and sweet basil.',
      fullDescription:
        'Our slow-fermented dough is stone-baked until airy and golden-blistered, layered with bright crushed tomato sauce, generous patches of melted mozzarella, fresh sweet basil leaves, and a finishing drizzle of cold-pressed olive oil.',
      ingredients: ['Artisanal Dough', 'Crushed Tomato Sauce', 'Fresh Mozzarella', 'Sweet Basil', 'Olive Oil'],
      prepTime: '15 mins (Demo)',
      dietary: 'Vegetarian',
      servingNote: '10-inch hand-stretched pie · Fictional demo menu item',
      image: dishMargheritaPizzaImg,
      featured: true,
      isDemo: true,
    },
    {
      id: 'crispy-veg-burger',
      name: 'Crispy Veg Burger',
      category: 'Burgers',
      price: 199,
      priceFormatted: '₹199',
      shortDescription:
        'Golden herb-crusted vegetable patty with melted cheddar, crisp lettuce, and signature house sauce.',
      fullDescription:
        'A crunchy spiced garden vegetable patty nestled inside a toasted sesame brioche bun with aged cheddar, crisp butter lettuce, vine-ripened tomato, and tangy herb aioli—served alongside seasoned golden fries.',
      ingredients: ['Toasted Sesame Bun', 'Herb Veg Patty', 'Cheddar Cheese', 'Butter Lettuce', 'Herb Aioli'],
      prepTime: '14 mins (Demo)',
      dietary: 'Vegetarian',
      servingNote: 'Served with seasoned fries · Fictional demo menu item',
      image: dishCrispyBurgerImg,
      featured: true,
      isDemo: true,
    },
    {
      id: 'chocolate-brownie',
      name: 'Chocolate Brownie',
      category: 'Desserts',
      price: 129,
      priceFormatted: '₹129',
      shortDescription:
        'Warm fudgy dark chocolate brownie paired with velvety vanilla scoop and rich cocoa ganache.',
      fullDescription:
        'Baked in small batches for a crisp crackled top and deeply fudgy center, our rich dark chocolate brownie arrives warm with a melting scoop of vanilla bean ice cream, glossy chocolate drizzle, and toasted nut crumble.',
      ingredients: ['70% Dark Cocoa', 'Brown Butter', 'Vanilla Bean Scoop', 'Chocolate Ganache', 'Roasted Nuts'],
      prepTime: '10 mins (Demo)',
      dietary: 'Vegetarian',
      servingNote: 'Served warm · Fictional demo menu item',
      image: dishChocolateBrownieImg,
      featured: true,
      isDemo: true,
    },
    {
      id: 'paneer-tikka',
      name: 'Paneer Tikka',
      category: 'Starters',
      price: 229,
      priceFormatted: '₹229',
      shortDescription:
        'Char-grilled cottage cheese cubes marinated in hung curd, roasted spices, and smoky peppers.',
      fullDescription:
        'Soft cubes of fresh cottage cheese marinated overnight in spiced hung yogurt, Kashmiri chili, and roasted cumin, then skewered with crisp bell peppers and onions until delicately charred. Served with house mint-coriander chutney.',
      ingredients: ['Fresh Paneer', 'Spiced Hung Curd', 'Bell Peppers', 'Roasted Cumin', 'Mint Chutney'],
      prepTime: '16 mins (Demo)',
      dietary: 'Vegetarian',
      servingNote: '6 char-grilled pieces with chutney · Fictional demo menu item',
      illustrationId: 'paneer-tikka',
      featured: true,
      isDemo: true,
    },
    {
      id: 'veg-biryani',
      name: 'Veg Biryani',
      category: 'Main Course',
      price: 219,
      priceFormatted: '₹219',
      shortDescription:
        'Fragrant aged basmati layered with spiced seasonal vegetables, saffron threads, and caramelized onions.',
      fullDescription:
        'Long-grain aromatic basmati rice slow-steamed in sealed copper-style dum fashion with tender garden vegetables, whole cardamom, saffron milk, fresh mint, and crisp golden birista onions. Accompanied by cooling cucumber raita.',
      ingredients: ['Aged Basmati Rice', 'Seasonal Vegetables', 'Saffron & Cardamom', 'Caramelized Onions', 'Cucumber Raita'],
      prepTime: '20 mins (Demo)',
      dietary: 'Vegetarian',
      servingNote: 'Served with cooling raita · Fictional demo menu item',
      illustrationId: 'veg-biryani',
      featured: true,
      isDemo: true,
    },
    {
      id: 'cold-coffee',
      name: 'Cold Coffee',
      category: 'Beverages',
      price: 149,
      priceFormatted: '₹149',
      shortDescription:
        'Chilled slow-brewed espresso blended with creamy milk, light cocoa dust, and velvety froth.',
      fullDescription:
        'Crafted with medium-dark roast Arabica espresso poured over chilled creamy milk, blended smooth for a café-style frothy crown and finished with a delicate dusting of cocoa powder.',
      ingredients: ['Arabica Espresso', 'Chilled Milk', 'Raw Cane Sugar', 'Velvet Froth', 'Cocoa Dust'],
      prepTime: '6 mins (Demo)',
      dietary: 'Vegetarian',
      servingNote: '350 ml tall chilled glass · Fictional demo menu item',
      illustrationId: 'cold-coffee',
      isDemo: true,
    },
    {
      id: 'fresh-lime-soda',
      name: 'Fresh Lime Soda',
      category: 'Beverages',
      price: 79,
      priceFormatted: '₹79',
      shortDescription:
        'Crisp sparkling soda muddled with hand-squeezed lime, fresh mint leaves, and sweet-salted balance.',
      fullDescription:
        'A refreshing palate cleanser made to order with freshly squeezed orchard limes, sparkling chilled soda, crushed ice, garden mint sprigs, and your preferred sweet, salted, or mixed seasoning.',
      ingredients: ['Fresh Lime Juice', 'Sparkling Soda', 'Garden Mint', 'Crushed Ice', 'Black Salt & Syrup'],
      prepTime: '5 mins (Demo)',
      dietary: 'Vegetarian',
      servingNote: 'Available Sweet, Salted, or Mixed · Fictional demo menu item',
      illustrationId: 'lime-soda',
      isDemo: true,
    },
  ] as MenuItem[],

  galleryItems: [
    {
      id: 'gallery-interior',
      title: 'Evening Dining Hall',
      category: 'Ambience',
      caption: 'Golden pendant lamps and candlelit walnut tables set a serene dining mood.',
      image: heroDemoRestoImg,
      alt: 'Demo Resto main dining room illuminated by warm golden pendant lamps',
      spanClass: 'md:col-span-2 md:row-span-2',
    },
    {
      id: 'gallery-pizza',
      title: 'Wood-Fired Margherita',
      category: 'Culinary',
      caption: 'Blistered artisanal sourdough crust topped with fresh basil and melted mozzarella.',
      image: dishMargheritaPizzaImg,
      alt: 'Classic Margherita Pizza served on a dark wood board',
    },
    {
      id: 'gallery-pasta',
      title: 'Velvety Alfredo Bowl',
      category: 'Culinary',
      caption: 'Silky fettuccine finished with shaved aged parmesan and cracked black pepper.',
      image: dishAlfredoPastaImg,
      alt: 'Creamy Alfredo Pasta plated in a dark ceramic bowl',
    },
    {
      id: 'gallery-table',
      title: 'Table for Two',
      category: 'Dining',
      caption: 'Warm oak textures, handcrafted stoneware, and unhurried evening conversations.',
      image: aboutDemoRestoImg,
      alt: 'Intimate oak dining table set with artisanal dishes and brass cutlery',
      spanClass: 'md:col-span-2',
    },
    {
      id: 'gallery-burger',
      title: 'Café Brioche Burger',
      category: 'Culinary',
      caption: 'Crispy herb-spiced vegetable burger paired with seasoned golden fries.',
      image: dishCrispyBurgerImg,
      alt: 'Crispy Veg Burger on toasted brioche bun with golden fries',
    },
    {
      id: 'gallery-brownie',
      title: 'Warm Chocolate Brownie',
      category: 'Desserts',
      caption: 'Dark fudgy brownie crowned with melting vanilla bean scoop and ganache.',
      image: dishChocolateBrownieImg,
      alt: 'Warm chocolate brownie topped with vanilla ice cream and chocolate drizzle',
    },
  ] as GalleryItem[],

  testimonials: [
    {
      id: 't1',
      quote:
        'Beautiful ambience and delicious food. A wonderful place to spend time with friends.',
      author: 'Aarav Verma',
      visitContext: 'Evening Dinner · Fictional Guest',
      rating: 5,
      demoLabel: 'Demo Rating 5.0 / 5',
    },
    {
      id: 't2',
      quote:
        'The Classic Margherita Pizza and Creamy Alfredo Pasta felt freshly crafted from start to finish. Warm lighting makes every table feel relaxed and unhurried.',
      author: 'Meera Kapoor',
      visitContext: 'Weekend Family Lunch · Fictional Guest',
      rating: 5,
      demoLabel: 'Demo Rating 5.0 / 5',
    },
    {
      id: 't3',
      quote:
        'Stopped by for Cold Coffee and the warm Chocolate Brownie. Calm music, welcoming staff, and an inviting café atmosphere.',
      author: 'Rohan Sharma',
      visitContext: 'Afternoon Café Visit · Fictional Guest',
      rating: 5,
      demoLabel: 'Demo Rating 4.9 / 5',
    },
    {
      id: 't4',
      quote:
        'Loved the Paneer Tikka and fragrant Veg Biryani. Everything arrived hot, thoughtfully plated, and balanced in flavor.',
      author: 'Ananya Mishra',
      visitContext: 'Family Celebration · Fictional Guest',
      rating: 5,
      demoLabel: 'Demo Rating 5.0 / 5',
    },
  ] as TestimonialItem[],

  // Configurable ordering URLs — leave empty for Demo Mode message
  ordering: {
    zomatoUrl: '',
    swiggyUrl: '',
    directOrderUrl: '',
    demoMessage:
      'Online ordering is available in demo mode. Restaurant ordering links can be configured by the owner.',
  },

  // Configurable Google Maps key (optional env var; falls back cleanly to fictional demo map)
  mapConfig: {
    apiKey: (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '',
    demoCoordsLabel: 'Fictional Demo Location · Civil Lines, Azamgarh',
    directionsNote:
      'Demo Resto is a fictional showcase venue. In a live restaurant deployment, this button links directly to the verified restaurant location on Google Maps.',
  },

  // Configurable social links — left empty intentionally so no fake social profiles are linked
  socialLinks: [
    { id: 'instagram', label: 'Instagram', url: '' },
    { id: 'facebook', label: 'Facebook', url: '' },
    { id: 'x', label: 'X (Twitter)', url: '' },
  ] as SocialLinkItem[],

  navLinks: [
    { label: 'Home', href: '#home' },
    { label: 'Menu', href: '#menu' },
    { label: 'About', href: '#about' },
    { label: 'Gallery', href: '#gallery' },
    { label: 'Location', href: '#location' },
    { label: 'Contact', href: '#contact' },
  ],
};
