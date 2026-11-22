import { ExclamationTriangleIcon, InboxIcon } from '@heroicons/react/24/outline';
import { useLanguage } from '../context/LanguageContext';

const Shell = ({ children }) => (
  <div className="flex flex-col items-center justify-center text-center py-16 px-6 gap-3">{children}</div>
);

export const LoadingState = ({ message }) => {
  const { t } = useLanguage();
  return (
    <Shell>
      <div
        className="h-10 w-10 rounded-full border-4 border-amber-500/20 border-t-amber-500 animate-spin"
        role="status"
        aria-label={message || t('common.loading')}
      />
      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
        {message || t('common.loading')}
      </p>
    </Shell>
  );
};

export const ErrorState = ({ title, message, onRetry }) => {
  const { t } = useLanguage();
  return (
    <Shell>
      <div className="p-3 rounded-2xl bg-red-500/10 text-red-500">
        <ExclamationTriangleIcon className="w-7 h-7" />
      </div>
      <h3 className="text-lg font-extrabold text-gray-900 dark:text-white">
        {title || t('common.errorTitle')}
      </h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
        {message || t('common.errorHint')}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-black text-sm font-extrabold rounded-xl transition cursor-pointer"
        >
          {t('common.retry')}
        </button>
      )}
    </Shell>
  );
};

export const EmptyState = ({ title, message, icon: Icon = InboxIcon, actionLabel, onAction }) => {
  const { t } = useLanguage();
  return (
    <Shell>
      <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-500">
        <Icon className="w-7 h-7" />
      </div>
      <h3 className="text-lg font-extrabold text-gray-900 dark:text-white">
        {title || t('common.emptyTitle')}
      </h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm">
        {message || t('common.emptyHint')}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-2 px-5 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white text-sm font-bold rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </Shell>
  );
};
