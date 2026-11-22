import React from 'react';
import { ShoppingBagIcon, ArrowRightIcon } from '@heroicons/react/24/outline';

// layout: 'grid' (default) or 'list'
const FoodCard = ({ food, onViewDetails, onAddToCart, layout = 'grid' }) => {
  const isList = layout === 'list';

  // Safe image path evaluator
  const getImageUrl = (img) => {
    if (!img) return '/images/home.jpg';
    return img.startsWith('/') || /^https?:\/\//i.test(img) ? img : `/${img}`;
  };

  const handleAdd = (e) => {
    e.stopPropagation();
    if (onAddToCart) onAddToCart(e, food);
  };

  const handleView = (e) => {
    e.stopPropagation();
    if (onViewDetails) onViewDetails(food);
  };

  return (
    <div
      className={`bg-gray-900 text-white rounded-3xl overflow-hidden shadow-xl border border-gray-800 flex group hover:border-emerald-500/50 transition-all duration-300 ${
        isList ? 'flex-col sm:flex-row' : 'flex-col justify-between'
      }`}
    >
      {/* Food Image */}
      <div
        className={`relative overflow-hidden bg-gray-800 shrink-0 ${
          isList ? 'w-full h-48 sm:w-56 sm:h-auto sm:min-h-[10rem]' : 'w-full h-52 sm:h-48'
        }`}
      >
        <img
          src={getImageUrl(food.image)}
          alt={food.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = '/images/home.jpg';
          }}
        />
        <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-emerald-400 capitalize border border-emerald-500/30 z-10">
          {food.category}
        </div>
      </div>

      {/* Card Content */}
      {isList ? (
        <div className="p-5 flex-1 flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
          <div className="flex-1 min-w-0">
            <h3 className="text-xl font-bold tracking-wide text-white group-hover:text-emerald-400 transition-colors">
              {food.name}
            </h3>
            <p className="text-sm text-gray-400 mt-1 line-clamp-2">
              {food.description || 'Deliciously prepared with fresh local ingredients.'}
            </p>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
            <div className="sm:text-right">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">PRICE</span>
              <span className="text-2xl font-black text-emerald-400">{food.price} ETB</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleAdd}
                className="w-11 h-11 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-600/30 transition-transform active:scale-95 cursor-pointer shrink-0"
                title="Add to Cart"
                aria-label="Add to Cart"
              >
                <ShoppingBagIcon className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleView}
                className="py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <span>View Details</span>
                <ArrowRightIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-xl font-bold tracking-wide text-white group-hover:text-emerald-400 transition-colors">
              {food.name}
            </h3>
            <p className="text-xs text-gray-400 mt-1 line-clamp-2">
              {food.description || 'Deliciously prepared with fresh local ingredients.'}
            </p>
          </div>

          {/* Price & Add to Cart Action */}
          <div className="flex items-center justify-between pt-2">
            <div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">PRICE</span>
              <span className="text-2xl font-black text-emerald-400">{food.price} ETB</span>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="w-12 h-12 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-600/30 transition-transform active:scale-95 cursor-pointer shrink-0"
              title="Add to Cart"
              aria-label="Add to Cart"
            >
              <ShoppingBagIcon className="w-6 h-6" />
            </button>
          </div>

          {/* View Details Button */}
          <button
            type="button"
            onClick={handleView}
            className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-600/20 active:scale-98 cursor-pointer"
          >
            <span>View Details</span>
            <ArrowRightIcon className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default FoodCard;