import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  EnvelopeIcon,
  EnvelopeOpenIcon,
  TrashIcon,
  MagnifyingGlassIcon
} from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import { contactService } from '../services/contactService';
import { translateTexts } from '../services/translationService';
import { LoadingState, EmptyState, ErrorState } from '../components/StateViews';

const getId = (m) => m._id || m.id;
const getName = (m) => m.name || m.fullName || 'Anonymous';
const getBody = (m) => m.message || m.text || m.body || '';
const isRead = (m) => Boolean(m.read);
const getTime = (m) => {
  const time = m.createdAt ? new Date(m.createdAt).getTime() : NaN;
  return Number.isNaN(time) ? 0 : time;
};
const formatDate = (m) => {
  const time = getTime(m);
  if (!time) return m.date || 'Recent';
  return new Date(time).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'read', label: 'Read' }
];

const AdminMessages = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState(null);
  const [translations, setTranslations] = useState({}); // message id -> English text
  const [translatingId, setTranslatingId] = useState(null);

  // Customers may write in Amharic or Afaan Oromoo: show an English version (language auto-detected)
  const handleTranslate = async (message) => {
    const id = getId(message);
    const original = getBody(message);
    setTranslatingId(id);
    try {
      const [english] = await translateTexts([original], 'en', { source: null });
      if (!english || english === original) {
        toast.info('No translation available. The message may already be English, or the translator is offline.');
      } else {
        setTranslations((prev) => ({ ...prev, [id]: english }));
      }
    } finally {
      setTranslatingId(null);
    }
  };

  const load = useCallback(async (silent = false) => {
    try {
      const data = await contactService.getAll();
      setMessages(Array.isArray(data) ? data : []);
      setError(false);
    } catch (err) {
      console.error('Error loading messages:', err);
      if (!silent) setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const interval = setInterval(() => load(true), 10000);
    return () => clearInterval(interval);
  }, [load]);

  const setReadState = async (message, read) => {
    const id = getId(message);
    setMessages((prev) => prev.map((m) => (getId(m) === id ? { ...m, read } : m)));
    try {
      await contactService.update(id, { read });
    } catch (err) {
      toast.error('Could not update the message.');
      load(true);
    }
  };

  const handleToggleOpen = (message) => {
    const id = getId(message);
    const opening = openId !== id;
    setOpenId(opening ? id : null);
    if (opening && !isRead(message)) setReadState(message, true);
  };

  const handleDelete = async (message) => {
    if (!window.confirm(`Delete the message from ${getName(message)}?`)) return;
    const id = getId(message);
    try {
      await contactService.remove(id);
      setMessages((prev) => prev.filter((m) => getId(m) !== id));
      toast.success('Message deleted');
    } catch (err) {
      toast.error('Could not delete the message.');
    }
  };

  const unreadCount = messages.filter((m) => !isRead(m)).length;

  const visibleMessages = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...messages]
      .sort((a, b) => getTime(b) - getTime(a))
      .filter((m) => {
        if (filter === 'unread' && isRead(m)) return false;
        if (filter === 'read' && !isRead(m)) return false;
        if (!q) return true;
        return [getName(m), m.email, m.phone, m.subject, getBody(m)]
          .filter(Boolean)
          .some((f) => String(f).toLowerCase().includes(q));
      });
  }, [messages, filter, search]);

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
          Customer Messages
        </h1>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 uppercase tracking-wider font-bold">
          Messages sent from the Contact page
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 max-w-md">
        <div className="bg-white dark:bg-gray-900 p-5 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total</p>
          <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">{messages.length}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm">
          <p className="text-xs font-bold text-amber-500 uppercase tracking-wider">Unread</p>
          <p className="text-2xl font-black text-amber-600 mt-1">{unreadCount}</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex bg-gray-100 dark:bg-gray-800 rounded-full p-1 self-start">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-4 py-1.5 text-xs font-bold rounded-full transition cursor-pointer ${
                filter === f.id
                  ? 'bg-amber-500 text-black'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email or text…"
            className="w-full pl-4 pr-10 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-full text-sm text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-amber-500/30"
          />
          <MagnifyingGlassIcon className="absolute right-3 top-2.5 w-4 h-4 text-gray-400 pointer-events-none" />
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
        {loading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState onRetry={() => { setLoading(true); setError(false); load(); }} />
        ) : visibleMessages.length === 0 ? (
          <EmptyState
            icon={EnvelopeIcon}
            title={messages.length === 0 ? 'No messages yet' : 'No messages match'}
            message={
              messages.length === 0
                ? 'When a customer uses the Contact form, the message will appear here.'
                : 'Try a different filter or search.'
            }
          />
        ) : (
          <ul className="divide-y divide-gray-100 dark:divide-gray-800">
            {visibleMessages.map((m) => {
              const id = getId(m);
              const open = openId === id;
              const unread = !isRead(m);
              return (
                <li key={id} className={unread ? 'bg-amber-500/5' : ''}>
                  <button
                    onClick={() => handleToggleOpen(m)}
                    className="w-full text-left px-6 py-4 flex items-start gap-4 cursor-pointer hover:bg-gray-50/60 dark:hover:bg-gray-800/40 transition-colors"
                  >
                    <div className={`p-2 rounded-xl mt-0.5 ${unread ? 'bg-amber-500/15 text-amber-500' : 'bg-gray-100 dark:bg-gray-800 text-gray-400'}`}>
                      {unread ? <EnvelopeIcon className="w-4 h-4" /> : <EnvelopeOpenIcon className="w-4 h-4" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-3">
                        <p className={`text-sm truncate ${unread ? 'font-black text-gray-900 dark:text-white' : 'font-bold text-gray-700 dark:text-gray-300'}`}>
                          {getName(m)}
                          {m.subject ? <span className="font-medium text-gray-500"> · {m.subject}</span> : null}
                        </p>
                        <span className="text-[11px] text-gray-400 whitespace-nowrap">{formatDate(m)}</span>
                      </div>
                      {!open && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">{getBody(m)}</p>
                      )}
                    </div>
                  </button>

                  {open && (
                    <div className="px-6 pb-5 pl-[4.5rem] space-y-4">
                      <p className="text-sm text-gray-700 dark:text-gray-200 whitespace-pre-wrap break-words">
                        {getBody(m) || 'No message text.'}
                      </p>
                      {translations[id] && (
                        <p className="text-sm text-gray-700 dark:text-gray-200 whitespace-pre-wrap break-words bg-blue-500/5 border border-blue-500/20 rounded-xl p-3">
                          <span className="block text-[10px] font-bold uppercase tracking-wider text-blue-500 mb-1">
                            English translation (machine)
                          </span>
                          {translations[id]}
                        </p>
                      )}
                      <div className="text-xs text-gray-500 dark:text-gray-400 space-y-0.5">
                        {m.email && <p>Email: {m.email}</p>}
                        {m.phone && <p>Phone: {m.phone}</p>}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {m.email && (
                          <a
                            href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || 'Your message to Habesha Restaurant'}`)}`}
                            className="px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white text-xs font-bold rounded-xl transition"
                          >
                            Reply by email
                          </a>
                        )}
                        <button
                          onClick={() => handleTranslate(m)}
                          disabled={translatingId === id}
                          className="px-3 py-1.5 bg-blue-100 text-blue-700 hover:bg-blue-200 disabled:opacity-60 text-xs font-bold rounded-xl transition cursor-pointer"
                        >
                          {translatingId === id ? 'Translating…' : 'Translate to English'}
                        </button>
                        <button
                          onClick={() => setReadState(m, !isRead(m))}
                          className="px-3 py-1.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 text-xs font-bold rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition cursor-pointer"
                        >
                          Mark as {isRead(m) ? 'unread' : 'read'}
                        </button>
                        <button
                          onClick={() => handleDelete(m)}
                          className="px-3 py-1.5 bg-red-100 text-red-600 hover:bg-red-600 hover:text-white text-xs font-bold rounded-xl transition cursor-pointer inline-flex items-center gap-1"
                        >
                          <TrashIcon className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

export default AdminMessages;
