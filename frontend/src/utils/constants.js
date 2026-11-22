// Categories for Menu filtering
export const CATEGORIES = ['appetizer', 'main', 'dessert', 'beverage'];

// Display labels for the categories (useful for UI components)
export const CATEGORY_LABELS = {
  appetizer: 'Appetizers',
  main: 'Main Course',
  dessert: 'Desserts',
  beverage: 'Beverages',
};

// Lifecycle of an order
export const ORDER_STATUSES = ['pending', 'confirmed', 'preparing', 'ready', 'delivered'];

// App Configuration
export const APP_NAME = 'RestoApp';

// Status colors for UI components (matching your Tailwind theme)
export const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  preparing: 'bg-indigo-100 text-indigo-800',
  ready: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
};