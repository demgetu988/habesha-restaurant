// src/pages/AdminProducts.jsx
import { useState, useEffect } from 'react';
import { 
  PlusIcon, 
  PencilSquareIcon, 
  TrashIcon, 
  ShoppingBagIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import { foodService } from '../services/foodService';
import { MultiLangField } from '../components/MultiLangField';
import { useLanguage } from '../context/LanguageContext';
import { adminTexts } from '../i18n/AdminTexts';
import { translateMissing } from '../utils/autoTranslate';

const AdminProducts = () => {
  const { language } = useLanguage();

  // Translator helper linked with adminTexts
  const t = (key) => {
    if (language === 'en') return key;
    const col = language === 'am' ? 1 : language === 'om' ? 2 : 0;
    const found = adminTexts.find((row) => row[0].toLowerCase() === key.toLowerCase());
    return found ? found[col] : key;
  };

  // (a) The list now starts empty and is filled from the database (no fake demo dishes)
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({ 
    name: { en: '', amh: '', oro: '' }, 
    category: 'Pasta & Rice', 
    price: '', 
    description: { en: '', amh: '', oro: '' }, 
    image: '' 
  });

  // 'Dessert' (not 'Desserts') so it matches the Dessert button on the user Menu page
  const categories = [
    'Breakfast',
    'Beef Dishes',
    'Chicken Dishes',
    'Dessert',
    'Hot Drinks',
    'Cold Drinks',
    'Vegetarian',
    'Fishes',
    'Pizza',
    'Burgers and Sandwich',
    'Pasta & Rice',
    'Traditional Drink'
  ];

  useEffect(() => {
    fetchProducts();
  }, []);

  // (b) Loads the real list from the database
  const fetchProducts = async () => {
    try {
      const res = await foodService.getAll();
      const fetched = res?.data || res || [];
      setProducts(Array.isArray(fetched) ? fetched : []);
    } catch (error) {
      console.error('Could not load products:', error);
      toast.error('Could not load the menu from the server.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setFormData({ 
      name: { en: '', amh: '', oro: '' }, 
      category: 'Pasta & Rice', 
      price: '', 
      description: { en: '', amh: '', oro: '' }, 
      image: '' 
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    setEditingProduct(product);
    setFormData({ 
      name: typeof product.name === 'string' ? { en: product.name, amh: '', oro: '' } : { en: product.name?.en || '', amh: product.name?.amh || '', oro: product.name?.oro || '' }, 
      category: product.category || 'Pasta & Rice', 
      price: product.price, 
      description: typeof product.description === 'string' ? { en: product.description, amh: '', oro: '' } : { en: product.description?.en || '', amh: product.description?.amh || '', oro: product.description?.oro || '' }, 
      image: product.image || '' 
    });
    setIsModalOpen(true);
  };

  // (c) Saves to the database. Errors are shown, never hidden.
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    const anyName = typeof formData.name === 'object'
      ? ['en', 'amh', 'oro'].some((k) => (formData.name[k] || '').trim())
      : formData.name;
    if (!anyName || !formData.price) {
      toast.error('Please type the dish name (in any language) and the price!');
      return;
    }

    try {
      // Missing languages are translated automatically; if that fails, save what was typed
      let translated = formData;
      try {
        translated = await translateMissing(formData);
      } catch (err) {
        console.warn('Auto-translate failed, saving without it.');
      }
      const payload = { ...translated, price: Number(formData.price) };

      if (editingProduct) {
        await foodService.update(editingProduct._id || editingProduct.id, payload);
        toast.success('Dish updated successfully!');
      } else {
        await foodService.create(payload);
        toast.success('New dish added successfully!');
      }

      await fetchProducts(); // reload the real list from the database
      setIsModalOpen(false);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to save dish.');
    }
  };

  // (d) Deletes from the database
  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this menu item?')) return;
    try {
      await foodService.delete(id);
      toast.success('Product removed from menu.');
      await fetchProducts();
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to delete dish.');
    }
  };

  const getDisplayName = (name) => {
    if (!name) return '';
    if (typeof name === 'string') return name;
    if (language === 'am' && name.amh) return name.amh;
    if (language === 'om' && name.oro) return name.oro;
    return name.en || name.amh || name.oro || '';
  };

  const getDisplayDesc = (desc) => {
    if (!desc) return '';
    if (typeof desc === 'string') return desc;
    if (language === 'am' && desc.amh) return desc.amh;
    if (language === 'om' && desc.oro) return desc.oro;
    return desc.en || desc.amh || desc.oro || '';
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
            {t('Products')}
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 uppercase tracking-wider font-bold">
            Add, update, or translate restaurant menu offerings across ENG, AMH, and ORO
          </p>
        </div>
        <button 
          onClick={handleOpenAddModal}
          className="flex items-center gap-2 px-5 py-3 bg-amber-500 hover:bg-amber-600 text-black font-extrabold rounded-2xl shadow-lg shadow-amber-500/20 transition-all cursor-pointer text-sm"
        >
          <PlusIcon className="w-5 h-5" />
          <span>{t('Add Dish') || 'Add New Dish'}</span>
        </button>
      </div>

      {/* Product List Table */}
      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 text-[11px] font-extrabold uppercase tracking-widest text-gray-400 bg-gray-50/50 dark:bg-gray-800/50">
                <th className="py-4 px-6">{t('Food Name') || 'Dish Name'}</th>
                <th className="py-4 px-6">Category</th>
                <th className="py-4 px-6">{t('Total Amount') ? 'Price' : 'Price'} (ETB)</th>
                <th className="py-4 px-6">Description</th>
                <th className="py-4 px-6 text-right">{t('Actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-sm">
              {loading && (
                <tr>
                  <td colSpan={5} className="py-10 px-6 text-center text-gray-400 text-sm">
                    Loading menu...
                  </td>
                </tr>
              )}

              {!loading && products.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 px-6 text-center text-gray-400 text-sm">
                    No dishes yet. Click "Add Dish" to create the first one.
                  </td>
                </tr>
              )}

              {products.map((product) => {
                const prodId = product._id || product.id;
                return (
                  <tr key={prodId} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                    <td className="py-4 px-6 font-bold text-gray-900 dark:text-white flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center overflow-hidden border border-amber-500/20 shrink-0">
                        {product.image ? (
                          <img src={product.image} alt={getDisplayName(product.name)} className="w-full h-full object-cover" onError={(e)=>{e.target.style.display='none'}} />
                        ) : (
                          <ShoppingBagIcon className="w-5 h-5 text-amber-500" />
                        )}
                      </div>
                      <div>
                        <p className="font-extrabold">{getDisplayName(product.name)}</p>
                        <p className="text-[10px] text-gray-400 font-medium">
                          Amh: {product.name?.amh || '—'} | Oro: {product.name?.oro || '—'}
                        </p>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="px-3 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold rounded-full">
                        {product.category || 'General'}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-extrabold text-gray-900 dark:text-white">
                      {product.price} ETB
                    </td>
                    <td className="py-4 px-6 text-gray-500 dark:text-gray-400 text-xs max-w-xs truncate" title={getDisplayDesc(product.description)}>
                      {getDisplayDesc(product.description)}
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      <button 
                        onClick={() => handleOpenEditModal(product)}
                        className="p-2 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-amber-500 hover:text-black rounded-xl transition-all cursor-pointer inline-flex"
                        title="Edit Item"
                      >
                        <PencilSquareIcon className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteProduct(prodId)}
                        className="p-2 bg-red-50 dark:bg-red-950/30 text-red-600 hover:bg-red-600 hover:text-white rounded-xl transition-all cursor-pointer inline-flex"
                        title={t('Delete')}
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-800 p-6 md:p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-black text-gray-900 dark:text-white">
                {editingProduct ? 'Edit Multi-Language Menu Item' : 'Add New Multi-Language Dish'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-2 bg-gray-100 dark:bg-gray-800 text-gray-500 hover:text-gray-900 dark:hover:text-white rounded-xl cursor-pointer"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <MultiLangField 
                label="Dish Name *" 
                values={formData.name} 
                onChange={(val) => setFormData({ ...formData, name: val })} 
              />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1.5">
                    Category *
                  </label>
                  <select 
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium outline-none focus:border-amber-500 text-gray-900 dark:text-white"
                  >
                    {categories.map((cat, idx) => (
                      <option key={idx} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1.5">
                    Price (ETB) *
                  </label>
                  <input 
                    type="number" 
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                    placeholder="150"
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium outline-none focus:border-amber-500 text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1.5">
                  Image Path / URL
                </label>
                <input 
                  type="text" 
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  placeholder="/images/risotto-pasta.jpg"
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium outline-none focus:border-amber-500 text-gray-900 dark:text-white"
                />
              </div>

              <MultiLangField 
                label="Description" 
                type="textarea"
                values={formData.description} 
                onChange={(val) => setFormData({ ...formData, description: val })} 
              />

              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-1/2 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-bold rounded-xl text-sm cursor-pointer hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="w-1/2 py-3 bg-amber-500 hover:bg-amber-600 text-black font-extrabold rounded-xl text-sm shadow-lg shadow-amber-500/20 cursor-pointer"
                >
                  {editingProduct ? 'Save Changes' : 'Add Dish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;