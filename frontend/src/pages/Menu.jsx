import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { foodService } from '../services/foodService';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useLanguage } from '../context/LanguageContext';
import FoodCard from '../components/FoodCard';
import SearchViewBar from '../components/SearchViewBar';
import { LoadingState, EmptyState } from '../components/StateViews';
import { XMarkIcon, ShoppingBagIcon, ArrowRightIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

// STEP: cut your whole `const MASTER_FALLBACK_MENU = [ ... ];` out of the old Menu.jsx,
// paste it into src/data/fallbackMenu.js and write `export const MASTER_FALLBACK_MENU = [ ... ];`
import { MASTER_FALLBACK_MENU } from '../data/fallbackMenu';

const categories = [
  { key: 'cat.all', value: '' },
  { key: 'cat.breakfast', value: 'breakfast' },
  { key: 'cat.beef', value: 'beef dishes' },
  { key: 'cat.chicken', value: 'chicken dishes' },
  { key: 'cat.dessert', value: 'dessert' },
  { key: 'cat.hotDrinks', value: 'hot drinks' },
  { key: 'cat.coldDrinks', value: 'cold drinks' },
  { key: 'cat.vegetarian', value: 'vegetarian' },
  { key: 'cat.fishes', value: 'fishes' },
  { key: 'cat.pizza', value: 'pizza' },
  { key: 'cat.burgers', value: 'burgers and sandwich' },
  { key: 'cat.pasta', value: 'pasta & rice' },
  { key: 'cat.traditional', value: 'traditional drink' }
];

// Categories that belong to the "Drinks" tab. Everything else is "Food".
const DRINK_CATEGORIES = ['hot drinks', 'cold drinks', 'traditional drink'];
const isDrinkCategory = (value) => DRINK_CATEGORIES.includes(String(value || '').toLowerCase());
const sectionOf = (categoryValue) => (isDrinkCategory(categoryValue) ? 'drinks' : 'food');

// Cart items use `qty`; older code used `quantity`. Accept both.
const getItemQty = (item) => Number(item.qty ?? item.quantity ?? 1) || 1;

// (a) Dishes from the database have names like { en, amh, oro }.
// pickText gives the text in the visitor's language, englishText gives the English one.
const LANG_KEY = { en: 'en', am: 'amh', om: 'oro' };
const pickText = (value, language) => {
  if (value && typeof value === 'object') {
    return value[LANG_KEY[language] || 'en'] || value.en || value.amh || value.oro || '';
  }
  return value || '';
};
const englishText = (value) =>
  value && typeof value === 'object' ? value.en || value.amh || value.oro || '' : value || '';

const Menu = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const search = (searchParams.get('search') || '').trim();
  const categoryParam = (searchParams.get('category') || '').trim().toLowerCase();
  const dishParam = (searchParams.get('dish') || '').trim();

  const [foods, setFoods] = useState([]);
  const [category, setCategory] = useState(() =>
    categories.some((c) => c.value === categoryParam) ? categoryParam : ''
  );
  const [section, setSection] = useState(() => sectionOf(categoryParam));
  const [loading, setLoading] = useState(true);
  const [selectedFood, setSelectedFood] = useState(null);

  // What is typed in the search box (the URL keeps the trimmed value)
  const [query, setQuery] = useState(search);
  const [view, setView] = useState('grid');

  const { isAuthenticated } = useAuth();
  const { cart, addToCart, getTotal } = useCart();
  // (b) `language` is needed to show dish names in the visitor's language
  const { t, language } = useLanguage();
  const navigate = useNavigate();

  const cartCount = cart.reduce((total, item) => total + getItemQty(item), 0);

  // Uses the translation if it exists, otherwise the plain English name
  const label = (key, fallback) => {
    const value = t(key);
    return value && value !== key ? value : fallback;
  };

  // Keep the box in sync when the search changes from outside (navbar box, "clear", etc.)
  useEffect(() => {
    setQuery((prev) => (prev.trim() === search ? prev : search));
  }, [search]);

  // A new search looks through every category
  useEffect(() => {
    if (search && category) setCategory('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  useEffect(() => {
    let cancelled = false;

    const filterByCategory = (items) =>
      category ? items.filter((item) => item.category.toLowerCase() === category.toLowerCase()) : items;

    const fetchFoods = async () => {
      setLoading(true);
      try {
        const res = await foodService.getAll({ category });
        if (cancelled) return;
        const fetched = res?.data || res || [];
        const fetchedItems = Array.isArray(fetched) ? fetched : [];

        // Combine database items with static fallback items so admin-added items show up
        const combinedMap = new Map();
        MASTER_FALLBACK_MENU.forEach((item) => combinedMap.set(item.name.toLowerCase(), item));

        // (c) Database dishes: name and description are { en, amh, oro }
        fetchedItems.forEach((item) => {
          const englishName = englishText(item?.name);
          if (item && englishName) {
            combinedMap.set(englishName.toLowerCase(), {
              _id: item._id || item.id || Date.now(),
              name: pickText(item.name, language) || englishName,
              category: (item.category || '').toLowerCase(),
              price: Number(item.price) || 0,
              image: item.image || '/images/home.jpg',
              description: pickText(item.description, language) || 'Freshly prepared dish.',
              ingredients: item.ingredients || []
            });
          }
        });

        setFoods(filterByCategory(Array.from(combinedMap.values())));
      } catch (err) {
        if (cancelled) return;
        console.error('Using local fallback datasets:', err);
        setFoods(filterByCategory(MASTER_FALLBACK_MENU));
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchFoods();
    return () => {
      cancelled = true;
    };
  }, [category, language]);

  // Items shown: a search looks through everything, otherwise only the selected tab
  const filteredFoods = useMemo(() => {
    if (search) {
      const q = search.toLowerCase();
      return foods.filter((food) =>
        [food.name, food.description, food.category, ...(Array.isArray(food.ingredients) ? food.ingredients : [])]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(q))
      );
    }
    const wantDrinks = section === 'drinks';
    return foods.filter((food) => isDrinkCategory(food.category) === wantDrinks);
  }, [foods, search, section]);

  // Chips that belong to the selected tab ("All" is always there)
  const visibleCategories = useMemo(
    () =>
      categories.filter(
        (c) => c.value === '' || isDrinkCategory(c.value) === (section === 'drinks')
      ),
    [section]
  );

  // Home page category tiles open /menu?category=breakfast (or hot drinks -> Drinks tab)
  useEffect(() => {
    if (categoryParam && categories.some((c) => c.value === categoryParam)) {
      setCategory(categoryParam);
      setSection(sectionOf(categoryParam));
    }
  }, [categoryParam]);

  // Home page "Featured Dishes" open /menu?dish=Kitfo and show that dish's details window
  useEffect(() => {
    if (!dishParam || loading) return;
    const match = foods.find((f) => String(f.name).toLowerCase() === dishParam.toLowerCase());
    if (match) {
      setSelectedFood(match);
      setSection(sectionOf(match.category));
    }
    setSearchParams({}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dishParam, loading, foods]);

  const clearSearch = () => {
    setQuery('');
    setSearchParams({}, { replace: true });
  };

  // Typing in the page search box updates the URL, so the navbar box stays in sync
  const handleSearchChange = (value) => {
    setQuery(value);
    const next = value.trim();
    if (next) setSearchParams({ search: next }, { replace: true });
    else setSearchParams({}, { replace: true });
  };

  const handleSectionClick = (next) => {
    setSection(next);
    setCategory('');
    if (search || categoryParam || dishParam) clearSearch();
  };

  const handleCategoryClick = (value) => {
    setCategory(value);
    if (search || categoryParam || dishParam) clearSearch();
  };

  const handleOpenDetails = (food) => {
    setSelectedFood(food);
  };

  const handleCloseDetails = () => {
    setSelectedFood(null);
  };

  const requireAuthAndProceed = (actionCallback) => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/checkout' } } });
    } else {
      actionCallback();
    }
  };

  const handleCartClick = (e, food) => {
    if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
    requireAuthAndProceed(() => {
      addToCart(food);
      navigate('/checkout');
    });
  };

  const handleAddToOrderInModal = (food) => {
    requireAuthAndProceed(() => {
      addToCart(food);
      handleCloseDetails();
      navigate('/checkout');
    });
  };

  const sections = [
    ['food', label('menu.food', 'Food')],
    ['drinks', label('menu.drinks', 'Drinks')]
  ];

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 animate-in fade-in duration-500 pb-28">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-white mb-4">{t('menu.title')}</h1>
        <p className="text-gray-500 dark:text-gray-400 max-w-xl mx-auto text-sm md:text-base">
          {t('menu.subtitle')}
        </p>
      </div>

      {/* Food / Drinks toggle */}
      <div className="flex justify-center mb-6">
        <div className="grid grid-cols-2 gap-1 w-full max-w-sm bg-gray-100 dark:bg-gray-800 rounded-3xl p-1.5 shadow-inner">
          {sections.map(([key, text]) => {
            const selected = !search && section === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleSectionClick(key)}
                aria-pressed={selected}
                className={`py-3 rounded-2xl text-base font-black transition-all duration-300 cursor-pointer ${
                  selected
                    ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-md'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white'
                }`}
              >
                {text}
              </button>
            );
          })}
        </div>
      </div>

      {/* Search + grid/list view */}
      <div className="max-w-3xl mx-auto mb-6">
        <SearchViewBar
          value={query}
          onChange={handleSearchChange}
          placeholder={t('nav.search')}
          view={view}
          onViewChange={setView}
        />
      </div>

      {/* Category Filter Chips (only the ones of the selected tab) */}
      <div className="flex flex-wrap justify-center gap-2 md:gap-3 mb-8">
        {visibleCategories.map((cat) => {
          const selected = !search && category === cat.value;
          return (
            <button
              key={cat.value || 'all'}
              onClick={() => handleCategoryClick(cat.value)}
              className={`px-5 py-2 rounded-full text-xs md:text-sm font-bold transition-all duration-300 cursor-pointer ${
                selected
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 scale-105'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              {t(cat.key)}
            </button>
          );
        })}
      </div>

      {/* Menu Grid / List */}
      {loading ? (
        <LoadingState />
      ) : filteredFoods.length > 0 ? (
        <div
          className={
            view === 'list'
              ? 'flex flex-col gap-5'
              : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8'
          }
        >
          {filteredFoods.map((food) => (
            <div
              key={food._id || food.id || food.name}
              className="animate-in zoom-in duration-300 cursor-pointer"
              onClick={() => handleOpenDetails(food)}
            >
              <FoodCard
                food={food}
                layout={view}
                onViewDetails={() => handleOpenDetails(food)}
                onAddToCart={(e) => handleCartClick(e, food)}
              />
            </div>
          ))}
        </div>
      ) : search ? (
        <EmptyState
          icon={MagnifyingGlassIcon}
          title={t('menu.noResultsTitle')}
          message={t('menu.noResultsHint', { q: search })}
          actionLabel={t('menu.clearSearch')}
          onAction={clearSearch}
        />
      ) : (
        <EmptyState
          title={t('menu.emptyCategoryTitle')}
          message={t('menu.emptyCategoryHint')}
          actionLabel={t('cat.all')}
          onAction={() => setCategory('')}
        />
      )}

      {/* Sticky Bottom Order Bar */}
      {cart.length > 0 && (
        <div
          onClick={() => requireAuthAndProceed(() => navigate('/checkout'))}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-[90%] max-w-lg bg-gray-900/90 dark:bg-gray-800/95 text-white p-4 rounded-2xl shadow-2xl backdrop-blur-md flex items-center justify-between border border-gray-700/50 cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="relative bg-emerald-600 p-2.5 rounded-xl">
              <ShoppingBagIcon className="h-6 w-6 text-white" />
              <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-black min-w-5 h-5 px-1 rounded-full flex items-center justify-center border-2 border-gray-900">
                {cartCount}
              </span>
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium">{t('menu.orderTotal')}</p>
              <p className="text-lg font-black text-emerald-400">{getTotal()} ETB</p>
            </div>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              requireAuthAndProceed(() => navigate('/checkout'));
            }}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition shadow-lg shadow-emerald-600/20 cursor-pointer"
          >
            <span>{t('menu.completeOrder')}</span>
            <ArrowRightIcon className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Item Details Pop-up Modal */}
      {selectedFood && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative bg-white dark:bg-gray-900 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-gray-100 dark:border-gray-800 animate-in zoom-in-95 duration-200">

            <button
              onClick={handleCloseDetails}
              aria-label="Close"
              className="absolute top-4 right-4 z-10 p-2 bg-black/50 hover:bg-black/80 text-white rounded-full transition cursor-pointer"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>

            <div className="h-64 w-full relative bg-gray-100 dark:bg-gray-800">
              <img
                src={selectedFood.image || '/images/home.jpg'}
                alt={selectedFood.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/images/home.jpg';
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
              <div className="absolute bottom-4 left-6 right-6">
                <span className="text-xs uppercase font-bold tracking-wider text-emerald-400 bg-emerald-950/80 px-2.5 py-1 rounded-md border border-emerald-500/30">
                  {selectedFood.category}
                </span>
                <h2 className="text-2xl font-black text-white mt-1">{selectedFood.name}</h2>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <h3 className="text-xs font-bold uppercase text-gray-400 tracking-wider mb-1">{t('menu.description')}</h3>
                <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
                  {selectedFood.description || 'Freshly prepared dish crafted with premium ingredients.'}
                </p>
              </div>

              {selectedFood.ingredients && selectedFood.ingredients.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase text-gray-400 tracking-wider mb-2">{t('menu.ingredients')}</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedFood.ingredients.map((ing, idx) => (
                      <span key={idx} className="text-xs font-semibold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 px-3 py-1 rounded-full border border-gray-200 dark:border-gray-700">
                        {ing}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
                <div>
                  <span className="text-xs text-gray-400 block">{t('menu.price')}</span>
                  <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                    {selectedFood.price} ETB
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleAddToOrderInModal(selectedFood)}
                    className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-xl font-bold transition shadow-lg shadow-emerald-600/20 text-sm cursor-pointer"
                  >
                    <ShoppingBagIcon className="h-5 w-5" />
                    <span>{t('menu.addToOrder')}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Menu;