// src/context/LanguageContext.jsx
import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { siteTexts } from '../i18n/siteTexts';
import { menuTexts } from '../i18n/menuTexts';
import { dishTexts } from '../i18n/dishTexts';

const STORAGE_KEY = 'habesha_lang';

export const LANGUAGES = [
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'am', short: 'አማ', label: 'አማርኛ' },
  { code: 'om', short: 'OM', label: 'Afaan Oromoo' }
];

// NOTE: Please have a native speaker review the Amharic and Afaan Oromoo text.
const translations = {
  en: {
    'nav.home': 'Home',
    'nav.menu': 'Menu',
    'nav.reserve': 'Reserve',
    'nav.events': 'Events',
    'nav.rooms': 'Rooms',
    'nav.gallery': 'Gallery',
    'nav.about': 'About',
    'nav.contact': 'Contact',
    'nav.cart': 'Cart',
    'nav.search': 'Search dishes…',
    'nav.login': 'Login',
    'nav.loginUser': 'Login as User',
    'nav.loginAdmin': 'Login as Admin',
    'nav.register': 'Register',
    'nav.profile': 'Profile',
    'nav.myOrders': 'My Orders',
    'nav.admin': 'Admin',
    'nav.logout': 'Logout',
    'nav.createAccount': 'Create Account (Register)',
    'nav.shoppingCart': 'Shopping Cart',
    'nav.items': 'Items',
    'nav.loggedInAs': 'Logged in as',
    'res.date': 'Select Date',
    'res.time': 'Time',
    'res.guests': 'Number of Guests',
    'res.requests': 'Special Request',
    'res.book': 'Book Table',
    'common.loading': 'Loading…',
    'common.errorTitle': 'Something went wrong',
    'common.errorHint': 'We could not load this page. Please check your connection and try again.',
    'common.retry': 'Try again',
    'common.emptyTitle': 'Nothing here yet',
    'common.emptyHint': 'Please check back soon.',
    'menu.title': 'Our Menu',
    'menu.subtitle': 'Explore our wide selection of delicious dishes. Add items to your cart to start an order.',
    'menu.orderTotal': 'Order Total',
    'menu.completeOrder': 'Complete Order',
    'menu.addToOrder': 'Add to Order',
    'menu.description': 'Description',
    'menu.ingredients': 'Key Ingredients',
    'menu.price': 'Price',
    'menu.emptyCategoryTitle': 'No dishes in this category',
    'menu.emptyCategoryHint': 'Try another category.',
    'menu.noResultsTitle': 'No dishes found',
    'menu.noResultsHint': 'Nothing matches “{q}”. Try another name or category.',
    'menu.clearSearch': 'Clear search',
    'menu.resultsFor': 'Results for “{q}”',
    'tab.food': 'Food',
    'tab.drinks': 'Drinks',
    'cat.all': 'All',
    'cat.breakfast': 'Breakfast',
    'cat.beef': 'Beef Dishes',
    'cat.chicken': 'Chicken Dishes',
    'cat.dessert': 'Desserts',
    'cat.hotDrinks': 'Hot Drinks',
    'cat.coldDrinks': 'Cold Drinks',
    'cat.vegetarian': 'Vegetarian',
    'cat.fishes': 'Fishes',
    'cat.pizza': 'Pizza',
    'cat.burgers': 'Burgers and Sandwich',
    'cat.pasta': 'Pasta & Rice',
    'cat.traditional': 'Traditional Drink'
  },
  am: {
    'nav.home': 'መነሻ',
    'nav.menu': 'ሜኑ',
    'nav.reserve': 'ቦታ ማስያዝ',
    'nav.events': 'ዝግጅቶች',
    'nav.rooms': 'ክፍሎች',
    'nav.gallery': 'ማዕከለ ስዕል',
    'nav.about': 'ስለ እኛ',
    'nav.contact': 'አግኙን',
    'nav.cart': 'ጋሪ',
    'nav.search': 'ምግብ ፈልግ…',
    'nav.login': 'ግባ',
    'nav.loginUser': 'እንደ ተጠቃሚ ግባ',
    'nav.loginAdmin': 'እንደ አስተዳዳሪ ግባ',
    'nav.register': 'ተመዝገብ',
    'nav.profile': 'መገለጫ',
    'nav.myOrders': 'ትእዛዞቼ',
    'nav.admin': 'አስተዳዳሪ',
    'nav.logout': 'ውጣ',
    'nav.createAccount': 'አካውንት ክፈት',
    'nav.shoppingCart': 'የግዢ ጋሪ',
    'nav.items': 'ዕቃዎች',
    'nav.loggedInAs': 'የገቡት እንደ',
    'res.date': 'ቀን ይምረጡ',
    'res.time': 'ሰዓት',
    'res.guests': 'የእንግዶች ብዛት',
    'res.requests': 'ልዩ ጥያቄ',
    'res.book': 'ጠረጴዛ ያዝ',
    'common.loading': 'በመጫን ላይ…',
    'common.errorTitle': 'የሆነ ችግር ተፈጥሯል',
    'common.errorHint': 'ይህን ገጽ መጫን አልተቻለም። እባክዎ ግንኙነትዎን ያረጋግጡና እንደገና ይሞክሩ።',
    'common.retry': 'እንደገና ሞክር',
    'common.emptyTitle': 'እስካሁን ምንም የለም',
    'common.emptyHint': 'እባክዎ ቆይተው ይመልከቱ።',
    'menu.title': 'ሜኑአችን',
    'menu.subtitle': 'ሰፊ የጣፋጭ ምግቦች ምርጫችንን ይመልከቱ። ትእዛዝ ለመጀመር ምግቦችን ወደ ጋሪዎ ያክሉ።',
    'menu.orderTotal': 'ጠቅላላ ዋጋ',
    'menu.completeOrder': 'ትእዛዝ ጨርስ',
    'menu.addToOrder': 'ወደ ትእዛዝ ጨምር',
    'menu.description': 'መግለጫ',
    'menu.ingredients': 'ዋና ዋና ግብዓቶች',
    'menu.price': 'ዋጋ',
    'menu.emptyCategoryTitle': 'በዚህ ምድብ ምንም ምግብ የለም',
    'menu.emptyCategoryHint': 'ሌላ ምድብ ይሞክሩ።',
    'menu.noResultsTitle': 'ምንም ምግብ አልተገኘም',
    'menu.noResultsHint': 'ከ“{q}” ጋር የሚመሳሰል ምንም የለም። ሌላ ስም ወይም ዓይነት ይሞክሩ።',
    'menu.clearSearch': 'ፍለጋውን አጥፋ',
    'menu.resultsFor': 'ለ“{q}” የተገኙ ውጤቶች',
    'tab.food': 'ምግብ',
    'tab.drinks': 'መጠጦች',
    'cat.all': 'ሁሉም',
    'cat.breakfast': 'ቁርስ',
    'cat.beef': 'የበሬ ሥጋ ምግቦች',
    'cat.chicken': 'የዶሮ ምግቦች',
    'cat.dessert': 'ጣፋጮች',
    'cat.hotDrinks': 'ትኩስ መጠጦች',
    'cat.coldDrinks': 'ቀዝቃዛ መጠጦች',
    'cat.vegetarian': 'ቬጀቴሪያን',
    'cat.fishes': 'የአሳ ምግቦች',
    'cat.pizza': 'ፒዛ',
    'cat.burgers': 'በርገርና ሳንድዊች',
    'cat.pasta': 'ፓስታና ሩዝ',
    'cat.traditional': 'ባህላዊ መጠጦች'
  },
  om: {
    'nav.home': 'Mana',
    'nav.menu': 'Menu',
    'nav.reserve': 'Iddoo Qabachuu',
    'nav.events': 'Taateewwan',
    'nav.rooms': 'Kutaalee',
    'nav.gallery': 'Suuraalee',
    'nav.about': 'Waa’ee Keenya',
    'nav.contact': 'Nu Qunnamaa',
    'nav.cart': 'Kaartii',
    'nav.search': 'Nyaata barbaadi…',
    'nav.login': 'Seeni',
    'nav.loginUser': 'Fayyadamaa Taatee Seeni',
    'nav.loginAdmin': 'Bulchaa Taatee Seeni',
    'nav.register': 'Galmaa’i',
    'nav.profile': 'Profaayilii',
    'nav.myOrders': 'Ajajoota Koo',
    'nav.admin': 'Bulchaa',
    'nav.logout': 'Bahi',
    'nav.createAccount': 'Akkaawuntii Uumi',
    'nav.shoppingCart': 'Kaartii Bittaa',
    'nav.items': 'Wantoota',
    'nav.loggedInAs': 'Kan seente:',
    'res.date': 'Guyyaa Filadhu',
    'res.time': 'Yeroo',
    'res.guests': 'Baay’ina Keessummaa',
    'res.requests': 'Gaaffii Addaa',
    'res.book': 'Minjaala Qabadhu',
    'common.loading': 'Fe’aa jira…',
    'common.errorTitle': 'Rakkoon uumameera',
    'common.errorHint': 'Fuulli kun fe’amuu hin dandeenye. Maaloo walqunnamtii keessan mirkaneessuun irra deebi’aa yaalaa.',
    'common.retry': 'Irra deebi’ii yaali',
    'common.emptyTitle': 'Amma wanti hin jiru',
    'common.emptyHint': 'Maaloo booda deebi’aa ilaalaa.',
    'menu.title': 'Menu Keenya',
    'menu.subtitle': 'Filannoo nyaata mi’aawaa keenya ilaalaa. Ajaja jalqabuuf nyaata kaartii keessanitti dabalaa.',
    'menu.orderTotal': 'Waliigala Ajajaa',
    'menu.completeOrder': 'Ajaja Xumuri',
    'menu.addToOrder': 'Ajajatti Dabali',
    'menu.description': 'Ibsa',
    'menu.ingredients': 'Wantoota Ijoo',
    'menu.price': 'Gatii',
    'menu.emptyCategoryTitle': 'Gosa kana keessa nyaanni hin jiru',
    'menu.emptyCategoryHint': 'Gosa biraa yaalaa.',
    'menu.noResultsTitle': 'Nyaanni hin argamne',
    'menu.noResultsHint': '“{q}” wajjin wanti walsimu hin jiru. Maqaa ykn gosa biraa yaalaa.',
    'menu.clearSearch': 'Barbaacha haqi',
    'menu.resultsFor': 'Bu’aa “{q}”',
    'tab.food': 'Nyaata',
    'tab.drinks': 'Dhugaatii',
    'cat.all': 'Hunda',
    'cat.breakfast': 'Ciree',
    'cat.beef': 'Nyaata Foon Saa’aa',
    'cat.chicken': 'Nyaata Lukkuu',
    'cat.dessert': 'Mi’aawaa',
    'cat.hotDrinks': 'Dhugaatii Ho’aa',
    'cat.coldDrinks': 'Dhugaatii Qabbanaa’aa',
    'cat.vegetarian': 'Nyaata Biqiltuu',
    'cat.fishes': 'Nyaata Qurxummii',
    'cat.pizza': 'Piizaa',
    'cat.burgers': 'Burgarii fi Saanduwiichii',
    'cat.pasta': 'Paastaa fi Ruuzii',
    'cat.traditional': 'Dhugaatii Aadaa'
  }
};

const LanguageContext = createContext(null);

const getInitialLanguage = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && translations[saved]) return saved;
  } catch (e) {
    /* storage unavailable */
  }
  return 'en';
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(getInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch (e) {
      /* ignore */
    }
  }, [language]);

  const t = useCallback(
    (key, vars = {}) => {
      const text = translations.en[key] ?? key;
      return Object.entries(vars).reduce(
        (result, [name, value]) => result.replaceAll(`{${name}}`, value),
        text
      );
    },
    []
  );

  const value = useMemo(() => ({ language, setLanguage, t }), [language, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside <LanguageProvider>');
  return ctx;
};

// [English, translated] pairs given to the page translator for the chosen language.
// Includes the site texts, the menu texts (ingredients) and ALL dish names + descriptions
// (built-in dishes and the ones added through the Admin Products page).
export const getSeedPairs = (target) => {
  const column = target === 'am' ? 1 : target === 'om' ? 2 : 0;
  if (!column) return [];

  const exact = Object.keys(translations.en)
    .filter((key) => translations[target]?.[key] && !translations.en[key].includes('{'))
    .map((key) => [translations.en[key], translations[target][key]]);

  [...siteTexts, ...menuTexts, ...dishTexts].forEach((row) => {
    if (row[column]) exact.push([row[0], row[column]]);
  });

  const variants = [];
  exact.forEach(([english, translated]) => {
    const lower = english.toLowerCase();
    if (lower !== english) variants.push([lower, translated]);
    if (english.length <= 40) {
      const upper = english.toUpperCase();
      if (upper !== english) variants.push([upper, translated]);
    }
  });

  return [...variants, ...exact];
};
