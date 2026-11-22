// Built-in menu, used together with the dishes that come from your backend / admin.
// Menu.jsx imports it:  import { MASTER_FALLBACK_MENU } from '../data/fallbackMenu';
export const MASTER_FALLBACK_MENU = [
  // ===== BREAKFAST =====
  { _id: 'b1', name: "Chechebsa", category: "breakfast", price: 250, image: "/images/chechebsa.jpg", description: "Shredded flatbread (Kita) pan-fried with berbere and spiced clarified butter (Kibe), served warm with honey or plain yogurt.", ingredients: ["Flatbread", "Kibe (Spiced Butter)", "Berbere", "Yogurt/Honey"] },
  { _id: 'b2', name: "Ful", category: "breakfast", price: 220, image: "/images/ful.jpg", description: "Fava beans slow-cooked with tomatoes, onions, garlic, green chilies, served with fresh warm crusty bread.", ingredients: ["Fava Beans", "Tomatoes", "Onions", "Green Peppers", "Feta Cheese"] },
  { _id: 'b3', name: "Kinche", category: "breakfast", price: 180, image: "/images/kinche.jpg", description: "Cracked wheat boiled soft and sauteed in purified spiced butter and herbs.", ingredients: ["Cracked Wheat", "Niter Kibe (Spiced Butter)", "Herbs"] },
  { _id: 'b4', name: "Genfo", category: "breakfast", price: 170, image: "/images/genfo.jpg", description: "Thick porridge made from roasted barley flour, formed into a pool filled with berbere and melted butter.", ingredients: ["Barley Flour", "Berbere", "Spiced Butter"] },
  { _id: 'b5', name: "Egg Firfir", category: "breakfast", price: 240, image: "/images/egg-firfir.jpg", description: "Scrambled eggs with onions, tomatoes, and green peppers sauteed into fresh Injera pieces.", ingredients: ["Eggs", "Injera", "Onions", "Tomatoes"] },
  { _id: 'b6', name: "Firfir", category: "breakfast", price: 230, image: "/images/firfir.jpg", description: "Torn pieces of fresh Injera soaked and cooked in spicy berbere sauce with clarified butter.", ingredients: ["Injera", "Berbere Sauce", "Clarified Butter"] },
  { _id: 'b7', name: "Omelette", category: "breakfast", price: 220, image: "/images/omelette.jpg", description: "Classic fluffy pan-fried egg omelette with herbs and served with toasted bread.", ingredients: ["Eggs", "Herbs", "Toast"] },
  { _id: 'b8', name: "Special Omelette", category: "breakfast", price: 300, image: "/images/special-omelette.jpg", description: "Fluffy omelette stuffed with cheese, diced peppers, onions, tomatoes, and mushrooms.", ingredients: ["Eggs", "Cheese", "Peppers", "Mushrooms"] },
  { _id: 'b9', name: "French Toast", category: "breakfast", price: 240, image: "/images/french-toast.jpg", description: "Golden fried egg-soaked bread served with organic honey or syrup.", ingredients: ["Bread", "Eggs", "Honey", "Cinnamon"] },
  { _id: 'b10', name: "Pancakes", category: "breakfast", price: 220, image: "/images/pancakes.jpg", description: "Fluffy stack of homemade pancakes drizzled with sweet honey.", ingredients: ["Flour", "Milk", "Honey"] },
  { _id: 'b11', name: "Bread with Honey", category: "breakfast", price: 150, image: "/images/bread-honey.jpg", description: "Freshly baked artisan bread served with pure local honey.", ingredients: ["Fresh Bread", "Local Honey"] },
  { _id: 'b12', name: "Bread with Jam", category: "breakfast", price: 160, image: "/images/bread-jam.jpg", description: "Freshly baked bread served with sweet fruit preserves.", ingredients: ["Fresh Bread", "Fruit Jam"] },
  { _id: 'b13', name: "Yogurt Breakfast", category: "breakfast", price: 180, image: "/images/yogurt.jpg", description: "Fresh natural yogurt bowl topped with local honey and nuts.", ingredients: ["Yogurt", "Honey", "Nuts"] },
  { _id: 'b14', name: "Fasting Ful", category: "breakfast", price: 210, image: "/images/fasting-ful.jpg", description: "Vegan style fava beans slow-cooked with olive oil, tomatoes, garlic, and chilies.", ingredients: ["Fava Beans", "Olive Oil", "Tomatoes", "Garlic"] },
  { _id: 'b15', name: "Special Chechebsa", category: "breakfast", price: 320, image: "/images/special-chechebsa.jpg", description: "Premium Chechebsa loaded with scrambled eggs, honey, and extra spiced butter.", ingredients: ["Flatbread", "Spiced Butter", "Eggs", "Honey"] },
  { _id: 'b16', name: "Enkulal Firfir", category: "breakfast", price: 260, image: "/images/enkulal-firfir.jpg", description: "Spiced scrambled eggs mixed with sautéed veggies and served with bread or injera.", ingredients: ["Eggs", "Peppers", "Onions", "Bread"] },
  { _id: 'b17', name: "Enkulal Tibs", category: "breakfast", price: 280, image: "/images/enkulal-tibs.jpg", description: "Scrambled eggs cooked with tender beef strips and spices.", ingredients: ["Eggs", "Beef Strips", "Berbere"] },
  { _id: 'b18', name: "Fatira with Honey", category: "breakfast", price: 250, image: "/images/fatira-honey.jpg", description: "Crispy layered pancake served warm with pure honey.", ingredients: ["Flour", "Honey", "Butter"] },
  { _id: 'b19', name: "Fatira with Egg", category: "breakfast", price: 300, image: "/images/fatira-egg.jpg", description: "Layered flatbread stuffed with egg and baked until golden.", ingredients: ["Flour", "Eggs", "Spices"] },
  { _id: 'b20', name: "Foul Special", category: "breakfast", price: 280, image: "/images/foul-special.jpg", description: "Fava bean stew loaded with boiled egg, feta cheese, tomato, and fresh bread.", ingredients: ["Fava Beans", "Boiled Egg", "Feta Cheese", "Bread"] },
  { _id: 'b21', name: "Toast with Egg", category: "breakfast", price: 220, image: "/images/toast-egg.jpg", description: "Classic toasted sliced bread served with two eggs cooked to order.", ingredients: ["Bread", "Eggs"] },
  { _id: 'b22', name: "Cheese Omelette", category: "breakfast", price: 280, image: "/images/cheese-omelette.jpg", description: "Omelette loaded with melted Ethiopian artisanal cheese.", ingredients: ["Eggs", "Melted Cheese"] },
  { _id: 'b23', name: "Vegetable Omelette", category: "breakfast", price: 270, image: "/images/veg-omelette.jpg", description: "Healthy omelette packed with bell peppers, spinach, and onions.", ingredients: ["Eggs", "Spinach", "Peppers"] },
  { _id: 'b24', name: "Breakfast Combo", category: "breakfast", price: 450, image: "/images/breakfast-combo.jpg", description: "A platter featuring Kinche, Chechebsa, and Enkulal Firfir.", ingredients: ["Kinche", "Chechebsa", "Eggs", "Toast"] },
  { _id: 'b25', name: "Continental Breakfast", category: "breakfast", price: 550, image: "/images/continental.jpg", description: "Full breakfast plate with eggs, sausage, toast, jam, and fresh juice.", ingredients: ["Eggs", "Sausage", "Toast", "Juice"] },

  // ===== BEEF DISHES =====
  { _id: 'beef1', name: "Kitfo", category: "beef dishes", price: 480, image: "/images/kitfo.jpg", description: "Minced prime beef seasoned with mitmita chili powder and purified herbal butter (Niter Kibe). Served raw, rare, or cooked.", ingredients: ["Prime Beef", "Mitmita", "Niter Kibe", "Ayib Cheese"] },
  { _id: 'beef2', name: "Zilzil Tibs", category: "beef dishes", price: 390, image: "/images/zilzil-tibs.jpg", description: "Strips of tender beef marinated and sautéed with onions, green peppers, and garlic in a sizzling hot pan.", ingredients: ["Beef Strips", "Onions", "Green Peppers", "Rosemary"] },
  { _id: 'beef3', name: "Dereko Tibs", category: "beef dishes", price: 420, image: "/images/dereko-tibs.jpg", description: "Pan-crisped dry beef cubes roasted with chili and herbs.", ingredients: ["Beef Cubes", "Green Peppers", "Rosemary"] },
  { _id: 'beef4', name: "Gored Gored", category: "beef dishes", price: 460, image: "/images/gored-gored.jpg", description: "Cubes of lean raw beef tossed in awaze sauce and warm herbal butter.", ingredients: ["Raw Beef Cubes", "Awaze Sauce", "Niter Kibe"] },

  // ===== CHICKEN DISHES =====
  { _id: 'chk1', name: "Doro Wat (Special)", category: "chicken dishes", price: 580, image: "/images/dorowat.jpg", description: "Slow-simmered chicken stewed in berbere spice, onions, and garlic, served with hard-boiled eggs.", ingredients: ["Chicken Drumsticks", "Boiled Egg", "Berbere", "Injera"] },
  { _id: 'chk2', name: "Chicken Tibs", category: "chicken dishes", price: 340, image: "/images/chicken-tibs.jpg", description: "Diced tender chicken breast sautéed with garlic, onions, peppers, and rosemary.", ingredients: ["Chicken Breast", "Garlic", "Onions", "Bell Pepper"] },
  { _id: 'chk3', name: "Chicken Cutlet", category: "chicken dishes", price: 310, image: "/images/chicken-cutlet.jpg", description: "Breaded chicken cutlet fried golden and served with seasoned fries.", ingredients: ["Chicken Fillet", "Breadcrumbs", "French Fries"] },

  // ===== DESSERTS =====
  { _id: 'des1', name: "Baklava Slice", category: "dessert", price: 140, image: "/images/baklava.jpg", description: "Rich, sweet pastry made of layers of filo dough filled with chopped nuts and honey.", ingredients: ["Filo Dough", "Chopped Nuts", "Honey Syrup"] },
  { _id: 'des2', name: "Chocolate Lava Cake", category: "dessert", price: 160, image: "/images/cake.jpg", description: "Warm chocolate cake with a molten gooey fudge chocolate center.", ingredients: ["Dark Chocolate", "Flour", "Cocoa Powder"] },
  { _id: 'des3', name: "Fruit Salad with Ice Cream", category: "dessert", price: 180, image: "/images/fruits.jpg", description: "Fresh seasonal tropical fruits served with a scoop of vanilla ice cream.", ingredients: ["Mango", "Banana", "Papaya", "Vanilla Ice Cream"] },

  // ===== HOT DRINKS =====
  { _id: 'hot1', name: "Ethiopian Macchiato", category: "hot drinks", price: 55, image: "/images/macchiato.jpg", description: "Layered dark espresso topped with steamed milk froth.", ingredients: ["Espresso", "Steamed Milk"] },
  { _id: 'hot2', name: "Traditional Organic Coffee", category: "hot drinks", price: 45, image: "/images/coffee.jpg", description: "Freshly roasted organic Jebena coffee brewed over coals.", ingredients: ["Organic Coffee Beans", "Cardamom"] },
  { _id: 'hot3', name: "Spiced Black Tea", category: "hot drinks", price: 35, image: "/images/tea.jpg", description: "Black tea infused with cinnamon, cloves, and ginger.", ingredients: ["Black Tea", "Cinnamon", "Cloves", "Ginger"] },

  // ===== COLD DRINKS =====
  { _id: 'cold1', name: "Ambo Mineral Water", category: "cold drinks", price: 50, image: "/images/ambo.jpg", description: "Naturally sparkling Ethiopian mineral water.", ingredients: ["Sparkling Mineral Water"] },
  { _id: 'cold2', name: "Fresh Mango Avocado Juice", category: "cold drinks", price: 130, image: "/images/mango-juice.jpg", description: "Layered fresh thick mango and creamy avocado smoothie juice.", ingredients: ["Fresh Mango", "Fresh Avocado", "Lime"] },
  { _id: 'cold3', name: "Soft Drinks (Coke/Sprite)", category: "cold drinks", price: 40, image: "/images/soda.jpg", description: "Chilled bottled soda beverage.", ingredients: ["Carbonated Water", "Flavorings"] },

  // ===== VEGETARIAN =====
  { _id: 'veg1', name: "Yetsom Beyaynetu", category: "vegetarian", price: 290, image: "/images/beyaynetu.jpg", description: "Combination platter of yellow split peas, lentils stew, cabbage, and spinach served on Injera.", ingredients: ["Shiro", "Lentils", "Yellow Peas", "Cabbage", "Injera"] },
  { _id: 'veg2', name: "Shiro Tagamino", category: "vegetarian", price: 190, image: "/images/shiro.jpg", description: "Powdered chickpeas cooked with garlic and berbere served bubbling in a clay pot.", ingredients: ["Chickpea Powder", "Berbere", "Garlic", "Claypot"] },
  { _id: 'veg3', name: "Misir Wat (Lentil Stew)", category: "vegetarian", price: 170, image: "/images/misir.jpg", description: "Red lentils slow cooked in berbere chili sauce.", ingredients: ["Red Lentils", "Berbere", "Onions"] },

  // ===== FISHES =====
  { _id: 'fish1', name: "Asa Tibs (Crispy Fried Fish)", category: "fishes", price: 350, image: "/images/asa-tibs.jpg", description: "Deep-fried seasoned fish fillets served with spicy dipping sauce.", ingredients: ["Fish Fillet", "Spices", "Awaze Dip"] },
  { _id: 'fish2', name: "Asa Dulet", category: "fishes", price: 320, image: "/images/asa-dulet.jpg", description: "Finely minced fried fish sautéed with onions, chilies, and herbs.", ingredients: ["Minced Fish", "Peppers", "Onions"] },
  { _id: 'fish3', name: "Fish Cutlet with Lemon", category: "fishes", price: 340, image: "/images/fish-cutlet.jpg", description: "Pan-fried tilapia fillet served with lemon juice and rice.", ingredients: ["Tilapia Fillet", "Lemon", "Herbs"] },

  // ===== PIZZA =====
  { _id: 'piz1', name: "Tibs Gourmet Pizza", category: "pizza", price: 390, image: "/images/beef-pizza.jpg", description: "Crispy pizza topped with seasoned beef tibs, mozzarella, and peppers.", ingredients: ["Pizza Crust", "Beef Tibs", "Mozzarella"] },
  { _id: 'piz2', name: "Garden Vegetarian Pizza", category: "pizza", price: 340, image: "/images/veg-pizza.jpg", description: "Topped with tomatoes, bell peppers, olives, mushrooms, and cheese.", ingredients: ["Pizza Crust", "Bell Peppers", "Olives", "Mushrooms"] },
  { _id: 'piz3', name: "Classic Margherita Pizza", category: "pizza", price: 310, image: "/images/margarita.jpg", description: "Classic tomato sauce, mozzarella cheese, and fresh basil.", ingredients: ["Tomato Sauce", "Mozzarella", "Basil"] },

  // ===== BURGERS AND SANDWICH =====
  { _id: 'brg1', name: "Special House Beef Burger", category: "burgers and sandwich", price: 280, image: "/images/burger.jpg", description: "Grilled beef patty topped with cheese, lettuce, tomato, and secret sauce.", ingredients: ["Beef Patty", "Cheese", "Lettuce", "Bun"] },
  { _id: 'brg2', name: "Club Sandwich with Fries", category: "burgers and sandwich", price: 240, image: "/images/sandwich.jpg", description: "Triple-layer sandwich packed with eggs, vegetables, and seasoned chicken.", ingredients: ["Toast", "Eggs", "Chicken", "Fries"] },
  { _id: 'brg3', name: "Spicy Tibs Sandwich", category: "burgers and sandwich", price: 250, image: "/images/tibs-sandwich.jpg", description: "Baguette bread stuffed with hot spicy sautéed beef tibs.", ingredients: ["Baguette", "Beef Tibs", "Hot Sauce"] },

  // ===== PASTA & RICE =====
  { _id: 'pasta1', name: "Pasta Bolognese (Minced Beef)", category: "pasta & rice", price: 230, image: "/images/pasta-meat.jpg", description: "Spaghetti served with savory spiced tomato and minced beef sauce.", ingredients: ["Spaghetti", "Minced Beef", "Tomato Sauce"] },
  { _id: 'pasta2', name: "Spiced Vegetable Rice", category: "pasta & rice", price: 190, image: "/images/rice-veg.jpg", description: "Flavored steamed rice tossed with fresh garden vegetables.", ingredients: ["Rice", "Carrots", "Peas", "Spices"] },
  { _id: 'pasta3', name: "Pasta Alicha (Mild)", category: "pasta & rice", price: 180, image: "/images/pasta-alicha.jpg", description: "Pasta sautéed in mild turmeric vegetable sauce.", ingredients: ["Pasta", "Turmeric Sauce", "Vegetables"] },

  // ===== TRADITIONAL DRINK =====
  { _id: 'trad1', name: "Premium Tej (Honey Wine)", category: "traditional drink", price: 190, image: "/images/tej.jpg", description: "Traditional ferment cooked from pure honey and Gesho leaves.", ingredients: ["Pure Honey", "Gesho (Rhamnus prinoides)"] },
  { _id: 'trad2', name: "Traditional Tella", category: "traditional drink", price: 110, image: "/images/tella.jpg", description: "Home-brewed traditional beer made from grain and Gesho.", ingredients: ["Barley", "Gesho"] },
  { _id: 'trad3', name: "Sweet Keribo", category: "traditional drink", price: 80, image: "/images/keribo.jpg", description: "Non-alcoholic traditional fermented grain drink.", ingredients: ["Roasted Barley", "Sugar"] }
];
