import React, { useState, useEffect } from 'react';
import { foodService } from '../services/foodService';

const categories = [
  "Breakfast", "Traditional Beef Dishes", "Chicken Dishes", "Lamb and Goat dishes", 
  "Vegetarian", "Fishes", "Pizza", "Burgers and Sandwich", "Pasta & Rice", 
  "Desserts", "Hot Drinks", "Cold Drink", "Traditional Drink"
];

const MenuDashboard = () => {
  const [foods, setFoods] = useState([]);
  const [activeCategory, setActiveCategory] = useState("Breakfast");

  useEffect(() => {
    const fetchFoods = async () => {
      try {
        const { data } = await foodService.getAll();
        setFoods(data);
      } catch (error) {
        console.error("Error fetching menu:", error);
      }
    };
    fetchFoods();
  }, []);

  const filteredFoods = foods.filter(food => food.category === activeCategory);

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">Menu Dashboard</h2>
      
      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded ${activeCategory === cat ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid Display */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredFoods.map(food => (
          <div key={food._id} className="border p-4 rounded shadow">
            <img src={food.image} alt={food.name} className="h-40 w-full object-cover mb-2" />
            <h3 className="font-bold">{food.name}</h3>
            <p>{food.price} ETB</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MenuDashboard;