const OrderStatus = ({ status }) => {
  // Normalize status string to lowercase for bulletproof key matching
  const normalizedStatus = (status || '').toLowerCase().trim();

  // Define status configurations for consistent styling and visual indicators
  const statusConfig = {
    pending: { 
      label: 'Pending', 
      color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800/50', 
      icon: '🟡' 
    },
    confirmed: { 
      label: 'Confirmed', 
      color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800/50', 
      icon: '🔵' 
    },
    preparing: { 
      label: 'Preparing', 
      color: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200 dark:border-orange-800/50', 
      icon: '🟠' 
    },
    ready: { 
      label: 'Ready', 
      color: 'bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400 border-teal-200 dark:border-teal-800/50', 
      icon: '🟢' 
    },
    delivered: { 
      label: 'Delivered', 
      color: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/50', 
      icon: '✅' 
    },
    cancelled: { 
      label: 'Cancelled', 
      color: 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400 border-rose-200 dark:border-rose-800/50', 
      icon: '❌' 
    }
  };

  // Fallback to neutral style if status is unknown
  const config = statusConfig[normalizedStatus] || { 
    label: status || 'Pending', 
    color: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-700', 
    icon: '⏳' 
  };

  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border transition-colors duration-300 ${config.color}`}>
      <span className="mr-1.5">{config.icon}</span>
      {config.label}
    </span>
  );
};

export default OrderStatus;