import api from './api';

const DEFAULT_FOODS = [
  // Breakfast
  { id: 'b1', name: "Chechebsa", category: "breakfast", price: 250, image: "/images/chechebsa.jpg", description: "Shredded flatbread (Kita) pan-fried with berbere and spiced clarified butter (Kibe), served warm with honey or plain yogurt." },
  { id: 'b2', name: "Ful", category: "breakfast", price: 220, image: "/images/ful.jpg", description: "Fava beans slow-cooked with tomatoes, onions, garlic, green chilies, served with fresh warm crusty bread." },
  { id: 'b3', name: "Kinche", category: "breakfast", price: 180, image: "/images/kinche.jpg", description: "Cracked wheat boiled soft and sauteed in purified spiced butter and herbs." },
  
  // Beef Dishes
  { id: 'beef1', name: "Kitfo", category: "beef dishes", price: 480, image: "/images/kitfo.jpg", description: "Minced prime beef seasoned with mitmita chili powder and purified herbal butter (Niter Kibe)." },
  { id: 'beef2', name: "Zilzil Tibs", category: "beef dishes", price: 390, image: "/images/zilzil-tibs.jpg", description: "Strips of tender beef marinated and sautéed with onions, green peppers, and garlic in a sizzling hot pan." },

  // Chicken Dishes
  { id: 'chk1', name: "Doro Wat (Special)", category: "chicken dishes", price: 580, image: "/images/dorowat.jpg", description: "Slow-simmered chicken stewed in berbere spice, onions, and garlic, served with hard-boiled eggs." },

  // Traditional Drink
  { id: 'trad1', name: "Premium Tej (Honey Wine)", category: "traditional drink", price: 190, image: "/images/tej.jpg", description: "Traditional ferment cooked from pure honey and Gesho leaves." },
  { id: 'trad2', name: "Traditional Tella", category: "traditional drink", price: 110, image: "/images/tella.jpg", description: "Home-brewed traditional beer made from grain and Gesho." },
  { id: 'trad3', name: "Sweet Keribo", category: "traditional drink", price: 80, image: "/images/keribo.jpg", description: "Non-alcoholic traditional fermented grain drink." }
];

export const foodService = {
  // Fetch all foods: retrieves backend data if online, combined with localStorage items
  getAll: async (params) => {
    try {
      const response = await api.get('/foods', { params });
      return response.data;
    } catch (error) {
      console.warn("Backend API offline, loading items from local storage.");
      const stored = localStorage.getItem('habesha_menu_items');
      let items = stored ? JSON.parse(stored) : DEFAULT_FOODS;
      
      // If storage was empty initially, seed it
      if (!stored) {
        localStorage.setItem('habesha_menu_items', JSON.stringify(DEFAULT_FOODS));
      }

      // Filter by category if params provided
      if (params && params.category) {
        items = items.filter(item => (item.category || '').toLowerCase() === params.category.toLowerCase());
      }
      return items;
    }
  },

  getById: async (id) => {
    try {
      const response = await api.get(`/foods/${id}`);
      return response.data;
    } catch (error) {
      const stored = localStorage.getItem('habesha_menu_items');
      const items = stored ? JSON.parse(stored) : DEFAULT_FOODS;
      const found = items.find(i => (i._id === id || i.id == id));
      if (found) return found;
      throw error;
    }
  },

  getFeatured: async () => {
    try {
      const response = await api.get('/foods/featured');
      return response.data;
    } catch (error) {
      const stored = localStorage.getItem('habesha_menu_items');
      const items = stored ? JSON.parse(stored) : DEFAULT_FOODS;
      return items.slice(0, 3);
    }
  },

  create: async (formData) => {
    try {
      const response = await api.post('/foods', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    } catch (error) {
      console.warn("Backend API offline for create, saving to local storage.");
      const stored = localStorage.getItem('habesha_menu_items');
      const current = stored ? JSON.parse(stored) : DEFAULT_FOODS;
      
      let newFoodData = {};
      if (formData instanceof FormData) {
        for (let [key, value] of formData.entries()) {
          newFoodData[key] = value;
        }
      } else {
        newFoodData = formData;
      }

      const newFood = { 
        id: Date.now(), 
        ...newFoodData,
        price: Number(newFoodData.price) || 0
      };

      const updated = [newFood, ...current];
      localStorage.setItem('habesha_menu_items', JSON.stringify(updated));
      return newFood;
    }
  },

  update: async (id, formData) => {
    try {
      const response = await api.put(`/foods/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    } catch (error) {
      console.warn("Backend API offline for update, updating in local storage.");
      const stored = localStorage.getItem('habesha_menu_items');
      const current = stored ? JSON.parse(stored) : DEFAULT_FOODS;
      
      let updateData = {};
      if (formData instanceof FormData) {
        for (let [key, value] of formData.entries()) {
          updateData[key] = value;
        }
      } else {
        updateData = formData;
      }

      const updated = current.map(item => {
        if ((item._id || item.id) == id) {
          return { ...item, ...updateData, price: Number(updateData.price) || item.price };
        }
        return item;
      });

      localStorage.setItem('habesha_menu_items', JSON.stringify(updated));
      return true;
    }
  },

  delete: async (id) => {
    try {
      const response = await api.delete(`/foods/${id}`);
      return response.data;
    } catch (error) {
      console.warn("Backend API offline for delete, removing from local storage.");
      const stored = localStorage.getItem('habesha_menu_items');
      const current = stored ? JSON.parse(stored) : DEFAULT_FOODS;
      const updated = current.filter(item => (item._id || item.id) != id);
      localStorage.setItem('habesha_menu_items', JSON.stringify(updated));
      return true;
    }
  },
};