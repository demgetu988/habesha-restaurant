import { useState } from 'react';
import { toast } from 'react-toastify';
import { MapPinIcon, PhoneIcon, EnvelopeIcon } from '@heroicons/react/24/solid';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import { useContent } from '../context/ContentContext';
import { contactService } from '../services/contactService';
import SmartLink from './SmartLink';

// Everything written here comes from Admin > Site Content > Footer.

const FooterTitle = ({ children }) => (
  <h4 className="flex items-center gap-3 text-sm font-black uppercase tracking-widest text-white">
    <span className="w-1.5 h-5 rounded-full bg-amber-400"></span>
    {children}
  </h4>
);

const SocialLink = ({ href, label, children }) =>
  href ? (
    <SmartLink
      to={href}
      aria-label={label}
      className="h-12 w-12 rounded-2xl bg-gray-800/80 text-gray-200 hover:bg-amber-500 hover:text-black flex items-center justify-center transition"
    >
      {children}
    </SmartLink>
  ) : null;

const Footer = () => {
  const { content } = useContent();
  const f = content.footer;
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);

  // The newsletter form sends a message to the admin (Admin > Messages) like the contact form
  const handleSubscribe = async (e) => {
    e.preventDefault();
    const clean = email.trim();
    if (!clean || sending) return;
    setSending(true);
    try {
      await contactService.send({
        name: 'Newsletter subscriber',
        email: clean,
        subject: 'Newsletter subscription',
        message: 'Please add me to the newsletter.',
        read: false
      });
      toast.success('Thank you! You are subscribed.');
      setEmail('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not subscribe. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <footer className="bg-gradient-to-b from-gray-900 via-gray-950 to-black text-gray-300">
      <div className="container mx-auto px-4 pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="h-14 w-14 rounded-2xl bg-gray-800/80 flex items-center justify-center shrink-0">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-8 w-8 text-white">
                  <circle cx="12" cy="12" r="5" />
                  <path d="M4 4v6M6 4v6M5 10v10M19 4c-1.5 1-2 3-2 5h2v11" />
                </svg>
              </div>
              <span className="text-3xl font-black text-white tracking-tight">{f.brand}</span>
            </div>
            <p className="text-sm leading-relaxed text-gray-400 max-w-sm">{f.description}</p>
            <div className="flex flex-wrap gap-3">
              <SocialLink href={f.facebook} label="Facebook">
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                  <path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.3v7A10 10 0 0 0 22 12z" />
                </svg>
              </SocialLink>
              <SocialLink href={f.twitter} label="X (Twitter)">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="h-5 w-5">
                  <path d="M4 4l16 16M20 4L4 20" />
                </svg>
              </SocialLink>
              <SocialLink href={f.instagram} label="Instagram">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </SocialLink>
              <SocialLink href={f.youtube} label="YouTube">
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                  <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5 3-5 3z" />
                </svg>
              </SocialLink>
            </div>
          </div>

          {/* Explore links */}
          <div className="space-y-6">
            <FooterTitle>{f.exploreTitle}</FooterTitle>
            <ul className="space-y-4">
              {(f.links || []).map((link, i) => (
                <li key={`${link.label}-${i}`}>
                  <SmartLink to={link.path} className="text-gray-400 hover:text-amber-400 transition">
                    {link.label}
                  </SmartLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-6">
            <FooterTitle>{f.contactTitle}</FooterTitle>
            <ul className="space-y-4 text-gray-400">
              {f.address && (
                <li className="flex items-start gap-3">
                  <MapPinIcon className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                  <span>{f.address}</span>
                </li>
              )}
              {f.phone && (
                <li className="flex items-center gap-3">
                  <PhoneIcon className="h-5 w-5 text-amber-500 shrink-0" />
                  <a href={`tel:${f.phone.replace(/\s+/g, '')}`} className="hover:text-amber-400 transition">{f.phone}</a>
                </li>
              )}
              {f.email && (
                <li className="flex items-center gap-3">
                  <EnvelopeIcon className="h-5 w-5 text-amber-500 shrink-0" />
                  <a href={`mailto:${f.email}`} className="hover:text-amber-400 transition">{f.email}</a>
                </li>
              )}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="space-y-6">
            <FooterTitle>{f.newsletterTitle}</FooterTitle>
            <p className="text-sm leading-relaxed text-gray-400">{f.newsletterText}</p>
            <form
              onSubmit={handleSubscribe}
              className="flex items-center gap-2 rounded-2xl border border-white/10 bg-gray-900/70 p-1.5"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                aria-label="Enter your email"
                className="flex-1 min-w-0 bg-transparent px-3 py-2.5 text-sm text-white placeholder-gray-500 outline-none"
              />
              <button
                type="submit"
                disabled={sending}
                aria-label="Subscribe"
                className="h-11 w-11 shrink-0 rounded-xl bg-amber-500 hover:bg-amber-600 text-black flex items-center justify-center transition disabled:opacity-60 cursor-pointer"
              >
                <ArrowRightIcon className="h-5 w-5" />
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-gray-500">
          <p>{f.copyright}</p>
          <div className="flex gap-6">
            <SmartLink to={f.privacyLink} className="hover:text-amber-400 transition">{f.privacyLabel}</SmartLink>
            <SmartLink to={f.termsLink} className="hover:text-amber-400 transition">{f.termsLabel}</SmartLink>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
