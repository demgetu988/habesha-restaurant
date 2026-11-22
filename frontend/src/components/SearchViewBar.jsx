import {
  MagnifyingGlassIcon,
  Squares2X2Icon,
  ListBulletIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';

// view: 'grid' | 'list'. Leave view/onViewChange out to hide the toggle.
const SearchViewBar = ({ value, onChange, placeholder = 'Search...', view, onViewChange }) => (
  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
    <form
      onSubmit={(e) => e.preventDefault()}
      role="search"
      className="flex flex-1 items-center gap-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl pl-4 pr-1.5 py-1.5 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20 transition"
    >
      <MagnifyingGlassIcon className="h-5 w-5 text-gray-400 shrink-0" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="flex-1 min-w-0 bg-transparent outline-none text-sm text-gray-900 dark:text-white placeholder-gray-400 py-2"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 dark:hover:text-white cursor-pointer"
        >
          <XMarkIcon className="h-4 w-4" />
        </button>
      )}
      <button
        type="submit"
        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition cursor-pointer"
      >
        Search
      </button>
    </form>

    {onViewChange && (
      <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 rounded-2xl p-1 self-start sm:self-auto">
        {[
          ['grid', Squares2X2Icon, 'Grid view'],
          ['list', ListBulletIcon, 'List view']
        ].map(([key, Icon, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => onViewChange(key)}
            title={label}
            aria-label={label}
            aria-pressed={view === key}
            className={`p-2.5 rounded-xl transition cursor-pointer ${
              view === key
                ? 'bg-white dark:bg-gray-700 text-emerald-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-800 dark:hover:text-white'
            }`}
          >
            <Icon className="h-5 w-5" />
          </button>
        ))}
      </div>
    )}
  </div>
);

export default SearchViewBar;