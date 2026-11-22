import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { foodService } from '../services/foodService';
import { useCart } from '../context/CartContext';
import { toast } from 'react-toastify';
import LoadingSpinner from '../components/LoadingSpinner';
import { ShoppingCartIcon } from '@heroicons/react/24/outline';

const FoodDetails = () => {
  const { id } = useParams();
  const [food, setFood] = useState(null);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchFood = async () => {
      try {
        const res = await foodService.getById(id);
        setFood(res.data);
      } catch (error) {
        toast.error("Could not load dish details.");
      }
    };
    fetchFood();
  }, [id]);

  const handleAdd = () => {
    addToCart(food);
    toast.success(`${food.name} added to your order!`);
  };

  if (!food) return <LoadingSpinner />;

  return (
    <div className="max-w-5xl mx-auto py-8 md:py-12 px-4 animate-in fade-in duration-500 pb-24">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
        
        {/* Food Image - Fully Mobile Responsive */}
        <div className="relative group bg-gray-100 dark:bg-gray-800 rounded-3xl overflow-hidden shadow-2xl">
          <img 
            src={food.image || '/images/home.jpg'} 
            alt={food.name} 
            className="w-full h-[320px] sm:h-[400px] object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]" 
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = '/images/home.jpg';
            }}
          />
          <div className="absolute top-4 left-4 bg-white/90 dark:bg-black/70 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
            {food.category || 'Specialty'}
          </div>
        </div>

        {/* Details Section */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-2 tracking-tight">
              {food.name}
            </h1>
            <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
              {food.price} ETB
            </p>
          </div>
          
          <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-sm sm:text-base">
            {food.description || "A delicious culinary creation prepared with the freshest ingredients to satisfy your cravings."}
          </p>

          <button 
            type="button"
            onClick={handleAdd} 
            className="w-full md:w-auto flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-2xl font-extrabold text-base transition-all shadow-lg shadow-emerald-600/20 hover:-translate-y-1 cursor-pointer"
          >
            <ShoppingCartIcon className="h-6 w-6" />
            <span>Add to Cart</span>
          </button>
        </div>

      </div>
    </div>
  );
};

export default FoodDetails;