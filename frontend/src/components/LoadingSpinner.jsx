const LoadingSpinner = ({ text = "Serving up something good..." }) => {
  return (
    <div className="flex flex-col justify-center items-center py-16 space-y-5">
      <div className="relative flex items-center justify-center">
        
        {/* Subtle Background Track */}
        <div className="absolute w-16 h-16 rounded-full border-4 border-gray-100 dark:border-gray-800"></div>
        
        {/* Primary Spinning Ring with Glow */}
        <div className="absolute w-16 h-16 rounded-full border-4 border-primary border-t-transparent border-l-transparent animate-spin shadow-[0_0_15px_rgba(225,29,72,0.3)]"></div>
        
        {/* Secondary Inner Spinning Ring (Opposite Direction) */}
        <div className="w-10 h-10 rounded-full border-4 border-rose-300 dark:border-rose-900 border-b-transparent border-r-transparent animate-[spin_1.5s_linear_infinite_reverse]"></div>
        
        {/* Pulsing Center Dot */}
        <div className="absolute w-2 h-2 bg-primary rounded-full animate-pulse"></div>
      </div>
      
      {/* Animated Loading Text */}
      <p className="text-gray-500 dark:text-gray-400 text-sm font-semibold animate-pulse tracking-widest uppercase">
        {text}
      </p>
    </div>
  );
};

export default LoadingSpinner;