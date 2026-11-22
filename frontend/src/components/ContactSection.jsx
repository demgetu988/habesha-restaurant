import { useState } from 'react';
import { toast } from 'react-toastify';
import { EnvelopeIcon, UserIcon, ChatBubbleBottomCenterTextIcon, PaperAirplaneIcon } from '@heroicons/react/24/outline';
import api from '../services/api'; // Import your configured axios instance

export default function ContactSection() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.email.trim() || !formData.message.trim()) {
      toast.error('Please fill in all contact fields');
      return;
    }

    setIsSubmitting(true);

    try {
      // Send message to backend API route (/api/contact)
      const response = await api.post('/contact', formData);
      
      toast.success(response.data.message || '✉️ Message sent successfully!');
      setFormData({ name: '', email: '', message: '' });
    } catch (error) {
      console.error('Contact submit error:', error);
      toast.error(error.response?.data?.message || 'Failed to send message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-20 bg-gray-50 dark:bg-gray-900 transition-colors">
      <div className="container mx-auto px-4 max-w-xl text-center">
        
        <div className="mb-8">
          <span className="text-xs font-black uppercase tracking-widest text-amber-600 dark:text-amber-400">Reach Out</span>
          <h2 className="text-3xl font-black text-gray-900 dark:text-white mt-1 tracking-tight">Contact Us</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">Have questions or want to make a special request? Send us a message.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700/80 space-y-5 text-left">
          
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-2">
              Your Name
            </label>
            <div className="relative">
              <UserIcon className="absolute left-3.5 top-3.5 h-5 w-5 text-gray-400" />
              <input 
                type="text" 
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your name" 
                className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-amber-500/20 text-gray-900 dark:text-white text-sm font-medium"
                required 
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-2">
              Email Address
            </label>
            <div className="relative">
              <EnvelopeIcon className="absolute left-3.5 top-3.5 h-5 w-5 text-gray-400" />
              <input 
                type="email" 
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="name@example.com" 
                className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-amber-500/20 text-gray-900 dark:text-white text-sm font-medium"
                required 
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300 mb-2">
              Message
            </label>
            <div className="relative">
              <ChatBubbleBottomCenterTextIcon className="absolute left-3.5 top-3.5 h-5 w-5 text-gray-400" />
              <textarea 
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows="4" 
                placeholder="Write your message here..." 
                className="w-full pl-11 pr-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-amber-500/20 text-gray-900 dark:text-white text-sm font-medium"
                required
              ></textarea>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isSubmitting}
            className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-extrabold transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 cursor-pointer disabled:opacity-50"
          >
            <PaperAirplaneIcon className="h-5 w-5" />
            <span>{isSubmitting ? 'Sending Message...' : 'Send Message'}</span>
          </button>
        
        </form>

      </div>
    </section>
  );
}