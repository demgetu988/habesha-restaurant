// src/pages/AdminEvents.jsx
import { useState, useEffect } from 'react';
import { 
  PlusIcon, 
  PencilSquareIcon, 
  TrashIcon, 
  CalendarDaysIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import api from '../services/api';
import { eventBookingService } from '../services/eventBookingService';
import { useLanguage } from '../context/LanguageContext';
import { adminTexts } from '../i18n/AdminTexts';
import { translateMissing } from '../utils/autoTranslate';
import { MultiLangField } from '../components/MultiLangField';

const DEFAULT_EVENTS = [
  { 
    id: 1, 
    title: { en: 'Traditional Coffee & Acoustic Night', amh: 'ባህላዊ ቡና እና የሙዚቃ ማንአት', oro: 'Bunni Aadaa fi Sirba Gurra' }, 
    category: 'Music Event', 
    date: '2026-11-15', 
    description: { en: 'Live traditional azmari music and ceremony.', amh: 'ቀጥታ የባህላዊ አዝማሪ ሙዚቃ እና ሥነ ሥርዓት።', oro: 'Muuziqaa aadaa fi sirna bunaa.' }, 
    image: '/images/event1.jpg' 
  },
  { 
    id: 2, 
    title: { en: 'Family Celebration Package', amh: 'የቤተሰብ ዝግጅት ፓኬጅ', oro: 'Paakeejii Ayyaana Maatii' }, 
    category: 'Functions & Groups', 
    date: 'Every Weekend', 
    description: { en: 'Large family gatherings and shared traditional platters.', amh: 'ትላልቅ የቤተሰብ ስብሰባዎች እና የተጋራ ባህላዊ ምግቦች።', oro: 'Walgahii maatii gurguddoo fi nyaata aadaa waloo.' }, 
    image: '/images/function1.jpg' 
  }
];

const AdminEvents = () => {
  const { language } = useLanguage();

  const t = (key) => {
    if (language === 'en') return key;
    const col = language === 'am' ? 1 : language === 'om' ? 2 : 0;
    const found = adminTexts.find((row) => row[0].toLowerCase() === key.toLowerCase());
    return found ? found[col] : key;
  };

  const [activeTab, setActiveTab] = useState('bookings');
  const [events, setEvents] = useState(DEFAULT_EVENTS);
  const [bookings, setBookings] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [formData, setFormData] = useState({ 
    title: { en: '', amh: '', oro: '' }, 
    category: 'Music Event', 
    date: '', 
    description: { en: '', amh: '', oro: '' }, 
    image: '' 
  });

  useEffect(() => {
    fetchEvents();
    fetchBookings();
    
    const interval = setInterval(fetchBookings, 3000);
    return () => clearInterval(interval);
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await api.get('/events');
      const fetched = res.data || res || [];
      if (fetched.length > 0) setEvents(fetched);
    } catch (error) {
      console.warn("Backend API offline for events, loading from localStorage.");
      const stored = localStorage.getItem('habesha_events');
      if (stored) {
        setEvents(JSON.parse(stored));
      } else {
        localStorage.setItem('habesha_events', JSON.stringify(DEFAULT_EVENTS));
        setEvents(DEFAULT_EVENTS);
      }
    }
  };

  const fetchBookings = async () => {
    try {
      const data = await eventBookingService.getAllBookings();
      setBookings(data || []);
    } catch (error) {
      console.error("Failed to load customer event bookings:", error);
    }
  };

  const handleUpdateBookingStatus = async (id, newStatus) => {
    try {
      await eventBookingService.updateStatus(id, newStatus);
      toast.success(`Booking status updated to ${newStatus}`);
      fetchBookings();
    } catch (err) {
      toast.error('Failed to update booking status.');
    }
  };

  const handleOpenAddModal = () => {
    setEditingEvent(null);
    setFormData({ 
      title: { en: '', amh: '', oro: '' }, 
      category: 'Music Event', 
      date: '', 
      description: { en: '', amh: '', oro: '' }, 
      image: '' 
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (event) => {
    setEditingEvent(event);
    setFormData({ 
      title: typeof event.title === 'string' ? { en: event.title, amh: '', oro: '' } : { en: event.title?.en || '', amh: event.title?.amh || '', oro: event.title?.oro || '' }, 
      category: event.category || 'Music Event', 
      date: event.date, 
      description: typeof event.description === 'string' ? { en: event.description, amh: '', oro: '' } : { en: event.description?.en || '', amh: event.description?.amh || '', oro: event.description?.oro || '' }, 
      image: event.image || '' 
    });
    setIsModalOpen(true);
  };

  const handleSaveEvent = async (e) => {
    e.preventDefault();
    const anyTitle = typeof formData.title === 'object'
      ? ['en', 'amh', 'oro'].some((k) => (formData.title[k] || '').trim())
      : formData.title;
    if (!anyTitle || !formData.date) {
      toast.error('Please type the title (in any language) and the date!');
      return;
    }

    try {
      // The other two languages are translated automatically
      const filled = await translateMissing(formData);
      if (editingEvent) {
        const evId = editingEvent._id || editingEvent.id;
        try { await api.put(`/events/${evId}`, filled); } catch (err) {}
        const updatedList = events.map(ev => ((ev._id === evId || ev.id === evId) ? { ...ev, ...filled } : ev));
        setEvents(updatedList);
        localStorage.setItem('habesha_events', JSON.stringify(updatedList));
        toast.success('Event/Function updated successfully with 3 languages!');
      } else {
        let newEv = { id: Date.now(), ...filled };
        try {
          const res = await api.post('/events', filled);
          if (res && (res.data || res._id || res.id)) {
            newEv = res.data || res;
          }
        } catch (err) {}
        const updatedList = [newEv, ...events];
        setEvents(updatedList);
        localStorage.setItem('habesha_events', JSON.stringify(updatedList));
        toast.success('New multi-language event published successfully!');
      }
      setIsModalOpen(false);
    } catch (error) {
      toast.error('Failed to save event.');
    }
  };

  const handleDeleteEvent = async (id) => {
    if (window.confirm('Are you sure you want to delete this event/function?')) {
      try { await api.delete(`/events/${id}`); } catch (err) {}
      const updatedList = events.filter(ev => (ev._id || ev.id) !== id);
      setEvents(updatedList);
      localStorage.setItem('habesha_events', JSON.stringify(updatedList));
      toast.success('Event/Function removed.');
    }
  };

  const getDisplayTitle = (title) => {
    if (!title) return '';
    if (typeof title === 'string') return title;
    if (language === 'am' && title.amh) return title.amh;
    if (language === 'om' && title.oro) return title.oro;
    return title.en || title.amh || title.oro || '';
  };

  const getDisplayDesc = (desc) => {
    if (!desc) return '';
    if (typeof desc === 'string') return desc;
    if (language === 'am' && desc.amh) return desc.amh;
    if (language === 'om' && desc.oro) return desc.oro;
    return desc.en || desc.amh || desc.oro || '';
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      
      {/* Header & Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
            {t('Live Entertainment') || 'Events & Functions Control Center'}
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 uppercase tracking-wider font-bold">
            Manage customer package inquiries and publish multi-language events
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-gray-100 dark:bg-gray-800 p-1 rounded-2xl flex">
            <button 
              onClick={() => setActiveTab('bookings')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${activeTab === 'bookings' ? 'bg-amber-500 text-black shadow-md' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
            >
              {t('Reservations') || 'Customer Bookings'} ({bookings.length})
            </button>
            <button 
              onClick={() => setActiveTab('catalog')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${activeTab === 'catalog' ? 'bg-amber-500 text-black shadow-md' : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'}`}
            >
              {t('Events') || 'Events Catalog'} ({events.length})
            </button>
          </div>

          {activeTab === 'catalog' && (
            <button 
              onClick={handleOpenAddModal}
              className="flex items-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-black font-extrabold rounded-2xl shadow-lg shadow-amber-500/25 transition-all cursor-pointer text-xs"
            >
              <PlusIcon className="w-4 h-4" />
              <span>{t('Add slide') || 'Add Event'}</span>
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: Customer Bookings */}
      {activeTab === 'bookings' && (
        <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800 text-[11px] font-extrabold uppercase tracking-widest text-gray-400 bg-gray-50/50 dark:bg-gray-800/50">
                  <th className="py-4 px-6">{t('Order ID')}</th>
                  <th className="py-4 px-6">{t('Customer Name')}</th>
                  <th className="py-4 px-6">Package / Event</th>
                  <th className="py-4 px-6">{t('Guests')} & Date</th>
                  <th className="py-4 px-6">{t('Status')}</th>
                  <th className="py-4 px-6 text-right">{t('Actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-sm">
                {(bookings || []).map((b) => {
                  const bId = b._id || b.id;
                  const status = b.status || 'Pending';

                  return (
                    <tr key={bId} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                      <td className="py-4 px-6 font-bold text-gray-900 dark:text-white">#{bId}</td>
                      <td className="py-4 px-6 font-bold text-gray-800 dark:text-gray-200">{b.customer || 'Valued Guest'}</td>
                      <td className="py-4 px-6 font-extrabold text-amber-600 dark:text-amber-400">{b.packageTitle}</td>
                      <td className="py-4 px-6 text-xs text-gray-500 dark:text-gray-400 font-semibold">
                        👥 {b.guests} {t('Guests')} | 📅 {b.date}
                      </td>
                      <td className="py-4 px-6">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                          status === 'Pending' ? 'bg-amber-500/10 text-amber-600 border border-amber-500/20' :
                          status === 'Approved' ? 'bg-blue-500/10 text-blue-600 border border-blue-500/20' :
                          'bg-red-500/10 text-red-600 border border-red-500/20'
                        }`}>
                          {t(status) || status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right space-x-1.5 whitespace-nowrap">
                        {status === 'Pending' && (
                          <>
                            <button 
                              onClick={() => handleUpdateBookingStatus(bId, 'Approved')}
                              className="px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white text-xs font-bold rounded-xl transition cursor-pointer"
                            >
                              {t('Accept') || 'Approve'}
                            </button>
                            <button 
                              onClick={() => handleUpdateBookingStatus(bId, 'Rejected')}
                              className="px-3 py-1.5 bg-red-100 dark:bg-red-950/40 text-red-600 hover:bg-red-600 hover:text-white text-xs font-bold rounded-xl transition cursor-pointer"
                            >
                              {t('Reject') || 'Reject'}
                            </button>
                          </>
                        )}
                        {status !== 'Pending' && (
                          <span className="text-xs font-bold text-gray-400 italic">Response Sent</span>
                        )}
                      </td>
                    </tr>
                  );
                })}

                {bookings.length === 0 && (
                  <tr>
                    <td colSpan="6" className="text-center py-12 text-gray-500 text-sm font-medium">
                      No customer event or package bookings received yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Events Catalog */}
      {activeTab === 'catalog' && (
        <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800 text-[11px] font-extrabold uppercase tracking-widest text-gray-400 bg-gray-50/50 dark:bg-gray-800/50">
                  <th className="py-4 px-6">{t('Title') || 'Title & Image'}</th>
                  <th className="py-4 px-6">Category</th>
                  <th className="py-4 px-6">Date / Schedule</th>
                  <th className="py-4 px-6">{t('Description')}</th>
                  <th className="py-4 px-6 text-right">{t('Actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-sm">
                {events.map((ev) => {
                  const evId = ev._id || ev.id;
                  return (
                    <tr key={evId} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                      <td className="py-4 px-6 font-bold text-gray-900 dark:text-white flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center overflow-hidden border border-amber-500/20 shrink-0">
                          {ev.image ? (
                            <img src={ev.image} alt={getDisplayTitle(ev.title)} className="w-full h-full object-cover" onError={(e)=>{e.target.style.display='none'}} />
                          ) : (
                            <CalendarDaysIcon className="w-5 h-5 text-amber-500" />
                          )}
                        </div>
                        <div>
                          <p className="font-extrabold">{getDisplayTitle(ev.title)}</p>
                          <p className="text-[10px] text-gray-400 font-medium">
                            Amh: {ev.title?.amh || '—'} | Oro: {ev.title?.oro || '—'}
                          </p>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="px-3 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold rounded-full">
                          {ev.category}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-bold text-gray-700 dark:text-gray-300">
                        {ev.date}
                      </td>
                      <td className="py-4 px-6 text-gray-500 dark:text-gray-400 text-xs max-w-xs truncate" title={getDisplayDesc(ev.description)}>
                        {getDisplayDesc(ev.description)}
                      </td>
                      <td className="py-4 px-6 text-right space-x-2">
                        <button 
                          onClick={() => handleOpenEditModal(ev)}
                          className="p-2 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-amber-500 hover:text-black rounded-xl transition-all cursor-pointer inline-flex"
                          title="Edit Event"
                        >
                          <PencilSquareIcon className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteEvent(evId)}
                          className="p-2 bg-red-50 dark:bg-red-950/30 text-red-600 hover:bg-red-600 hover:text-white rounded-xl transition-all cursor-pointer inline-flex"
                          title={t('Delete')}
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-800 p-6 md:p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-black text-gray-900 dark:text-white">
                {editingEvent ? 'Edit Multi-Language Event' : 'Publish New Multi-Language Event'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-2 bg-gray-100 dark:bg-gray-800 text-gray-500 hover:text-gray-900 dark:hover:text-white rounded-xl cursor-pointer"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEvent} className="space-y-4">
              {/* Multi-language Field for Title */}
              <MultiLangField 
                label="Event Title *" 
                values={formData.title} 
                onChange={(val) => setFormData({ ...formData, title: val })} 
              />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1.5">
                    Category *
                  </label>
                  <select 
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium outline-none focus:border-amber-500 text-gray-900 dark:text-white"
                  >
                    <option value="Music Event">Music Event</option>
                    <option value="Functions & Groups">Functions & Groups</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1.5">
                    Date / Schedule *
                  </label>
                  <input 
                    type="text" 
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                    placeholder="e.g., Nov 20, 2026"
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium outline-none focus:border-amber-500 text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-1.5">
                  {t('Background image link') || 'Image Path / URL'}
                </label>
                <input 
                  type="text" 
                  value={formData.image}
                  onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                  placeholder="/images/event.jpg"
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium outline-none focus:border-amber-500 text-gray-900 dark:text-white"
                />
              </div>

              {/* Multi-language Field for Description */}
              <MultiLangField 
                label="Description" 
                type="textarea"
                values={formData.description} 
                onChange={(val) => setFormData({ ...formData, description: val })} 
              />

              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-1/2 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-bold rounded-xl text-sm cursor-pointer hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="w-1/2 py-3 bg-amber-500 hover:bg-amber-600 text-black font-extrabold rounded-xl text-sm shadow-lg shadow-amber-500/25 cursor-pointer"
                >
                  {editingEvent ? 'Save Changes' : 'Publish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminEvents;