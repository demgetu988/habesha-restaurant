import api from './api';

const DEFAULT_BOOKINGS = [
  { _id: 'EV-501', customer: 'Yared Getachew', packageTitle: 'Traditional Coffee & Acoustic Night', guests: 4, date: '2026-11-15', status: 'Pending', timestamp: '2026-11-02 21:00' },
  { _id: 'EV-502', customer: 'Tigist Bekele', packageTitle: 'Family Celebration Package', guests: 10, date: '2026-11-08', status: 'Approved', timestamp: '2026-11-01 15:30' }
];

export const eventBookingService = {
  // Customer books an event or package
  createBooking: async (bookingData) => {
    try {
      const response = await api.post('/event-bookings', bookingData);
      return response.data;
    } catch (error) {
      console.warn("Backend offline for event booking, saving to localStorage.");
      const current = await eventBookingService.getAllBookings();
      const newBooking = {
        _id: `EV-${Math.floor(1000 + Math.random() * 9000)}`,
        customer: bookingData.customerName || bookingData.customer || 'Valued Guest',
        packageTitle: bookingData.packageTitle || bookingData.title || 'Special Event Package',
        guests: bookingData.guests || 2,
        date: bookingData.date || '2026-11-20',
        status: 'Pending',
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
        ...bookingData
      };
      const updated = [newBooking, ...current];
      localStorage.setItem('habesha_event_bookings', JSON.stringify(updated));
      return newBooking;
    }
  },

  // Admin: Get all customer event bookings
  getAllBookings: async () => {
    try {
      const response = await api.get('/event-bookings');
      return response.data;
    } catch (error) {
      console.warn("Backend offline for admin event bookings, loading from localStorage.");
      const stored = localStorage.getItem('habesha_event_bookings');
      if (stored) return JSON.parse(stored);
      localStorage.setItem('habesha_event_bookings', JSON.stringify(DEFAULT_BOOKINGS));
      return DEFAULT_BOOKINGS;
    }
  },

  // Admin: Update booking status (Pending -> Approved -> Rejected)
  updateStatus: async (id, statusPayload) => {
    const newStatus = typeof statusPayload === 'object' && statusPayload !== null 
      ? (statusPayload.status || 'Pending') 
      : statusPayload;

    try {
      const response = await api.patch(`/event-bookings/${id}/status`, { status: newStatus });
      return response.data;
    } catch (error) {
      console.warn("Backend offline for event status update, updating localStorage.");
      const current = await eventBookingService.getAllBookings();
      const updated = current.map(b => {
        const bId = b._id || b.id;
        if (String(bId) === String(id)) {
          return { ...b, status: newStatus };
        }
        return b;
      });
      localStorage.setItem('habesha_event_bookings', JSON.stringify(updated));
      return true;
    }
  }
};

export default eventBookingService;