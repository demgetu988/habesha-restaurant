import { useState } from 'react';
import { toast } from 'react-toastify';
import { 
  CalendarDaysIcon, 
  ClockIcon, 
  UserGroupIcon, 
  PhoneIcon,
  ChatBubbleBottomCenterTextIcon 
} from '@heroicons/react/24/outline';

const ReservationForm = () => {
  // Expanded state to include special requests to match your new navbar item
  const [formData, setFormData] = useState({ date: '', time: '', guests: 2, phone: '', notes: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    // Here you would connect to your reservation service
    toast.success("Reservation request sent! We'll confirm shortly.");
    setFormData({ date: '', time: '', guests: 2, phone: '', notes: '' });
  };

  return (
    <div className="max-w-md mx-auto bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700">
      <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Book a Table</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* 1. Date Input (Linked to Navbar) */}
        <div id="date" className="relative scroll-mt-24">
          <label className="block text-xs font-bold text-gray-500 mb-1 pl-1">Select Date</label>
          <div className="relative">
            <CalendarDaysIcon className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
            <input 
              type="date" 
              required 
              className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl outline-none text-gray-900 dark:text-white" 
              value={formData.date} 
              onChange={(e) => setFormData({...formData, date: e.target.value})} 
            />
          </div>
        </div>

        {/* 2. Time Input (Linked to Navbar) */}
        <div id="time" className="relative scroll-mt-24">
          <label className="block text-xs font-bold text-gray-500 mb-1 pl-1">Time</label>
          <div className="relative">
            <ClockIcon className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
            <input 
              type="time" 
              required 
              className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl outline-none text-gray-900 dark:text-white" 
              value={formData.time} 
              onChange={(e) => setFormData({...formData, time: e.target.value})} 
            />
          </div>
        </div>

        {/* 3. Guests Input (Linked to Navbar) */}
        <div id="guests" className="relative scroll-mt-24">
          <label className="block text-xs font-bold text-gray-500 mb-1 pl-1">Number of Guests</label>
          <div className="relative">
            <UserGroupIcon className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
            <input 
              type="number" 
              min="1" 
              max="10" 
              required 
              className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl outline-none text-gray-900 dark:text-white" 
              placeholder="Number of guests" 
              value={formData.guests} 
              onChange={(e) => setFormData({...formData, guests: e.target.value})} 
            />
          </div>
        </div>

        {/* Phone Input */}
        <div className="relative">
          <label className="block text-xs font-bold text-gray-500 mb-1 pl-1">Contact Number</label>
          <div className="relative">
            <PhoneIcon className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
            <input 
              type="tel" 
              required 
              className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl outline-none text-gray-900 dark:text-white" 
              placeholder="Phone number" 
              value={formData.phone} 
              onChange={(e) => setFormData({...formData, phone: e.target.value})} 
            />
          </div>
        </div>

        {/* 4. Special Request Input (Linked to Navbar) */}
        <div id="requests" className="relative scroll-mt-24">
          <label className="block text-xs font-bold text-gray-500 mb-1 pl-1">Special Request</label>
          <div className="relative">
            <ChatBubbleBottomCenterTextIcon className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
            <textarea 
              rows="2"
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl outline-none text-gray-900 dark:text-white resize-none" 
              placeholder="Allergies, window seats, or special arrangements..." 
              value={formData.notes} 
              onChange={(e) => setFormData({...formData, notes: e.target.value})} 
            />
          </div>
        </div>

        {/* 5. Book Table Action Container (Linked to Navbar) */}
        <div id="submit" className="pt-2 scroll-mt-24">
          <button type="submit" className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:bg-rose-700 transition shadow-lg shadow-primary/20">
            Confirm Reservation
          </button>
        </div>
      </form>
    </div>
  );
};

export default ReservationForm;