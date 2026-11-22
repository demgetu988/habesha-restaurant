// src/pages/AdminContent.jsx
import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import {
  ArrowUpIcon,
  ArrowDownIcon,
  TrashIcon,
  PlusIcon,
  ArrowTopRightOnSquareIcon
} from '@heroicons/react/24/outline';
import { useContent } from '../context/ContentContext';
import { contentService } from '../services/contentService';
import { DEFAULT_CONTENT } from '../data/defaultContent';
import { useLanguage } from '../context/LanguageContext';
import { adminTexts } from '../i18n/AdminTexts';
import { MultiLangField } from '../components/MultiLangField';
import { translateMissing } from '../utils/autoTranslate';

const clone = (value) => JSON.parse(JSON.stringify(value));

const TABS = [
  { key: 'hero', label: 'Home Slides' },
  { key: 'categories', label: 'Quick Navigation' },
  { key: 'groups', label: 'Group Bookings' },
  { key: 'events', label: 'Live Entertainment' },
  { key: 'rooms', label: 'Rooms' },
  { key: 'about', label: 'About' },
  { key: 'gallery', label: 'Gallery' },
  { key: 'footer', label: 'Footer' }
];

const SITE_LINKS = [
  ['/', 'Home page'],
  ['/menu', 'Full menu'],
  ['/menu?category=breakfast', 'Menu: Breakfast'],
  ['/menu?category=beef%20dishes', 'Menu: Beef dishes'],
  ['/menu?category=chicken%20dishes', 'Menu: Chicken dishes'],
  ['/menu?category=hot%20drinks', 'Menu: Hot drinks'],
  ['/menu?category=cold%20drinks', 'Menu: Cold drinks'],
  ['/menu?category=dessert', 'Menu: Desserts'],
  ['/functions-groups', 'Functions & Groups'],
  ['/music-events', 'Events'],
  ['/rooms', 'Rooms'],
  ['/reservation', 'Book a table'],
  ['/#about', 'About section'],
  ['/#gallery', 'Gallery section'],
  ['/#contact', 'Contact form']
];

const ABOUT_ICON_OPTIONS = [
  ['fire', 'Fire'],
  ['sparkles', 'Sparkles'],
  ['heart', 'Heart'],
  ['shield', 'Shield'],
  ['food', 'Fork and knife'],
  ['community', 'People'],
  ['award', 'Trophy'],
  ['star', 'Star']
];

const inputClass =
  'w-full px-3 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20';

const Field = ({ label, hint, children, className = '' }) => (
  <label className={`block ${className}`}>
    <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">
      {label}
    </span>
    {children}
    {hint && <span className="block text-[11px] text-gray-400 mt-1">{hint}</span>}
  </label>
);

const TextInput = ({ value, onChange, placeholder, list }) => (
  <input
    type="text"
    value={value ?? ''}
    onChange={(e) => onChange(e.target.value)}
    placeholder={placeholder}
    list={list}
    className={inputClass}
  />
);

const ImageInput = ({ value, onChange }) => (
  <div className="flex items-start gap-3">
    <div className="flex-1">
      <TextInput value={value} onChange={onChange} placeholder="https://...  or  /images/photo.jpg" />
    </div>
    {value ? (
      <img
        src={value}
        alt=""
        className="h-11 w-16 rounded-lg object-cover border border-gray-200 dark:border-gray-700 bg-gray-100"
        onError={(e) => { e.currentTarget.style.opacity = '0.2'; }}
      />
    ) : null}
  </div>
);

const IconButton = ({ label, onClick, disabled, danger, children }) => (
  <button
    type="button"
    title={label}
    aria-label={label}
    onClick={onClick}
    disabled={disabled}
    className={`p-1.5 rounded-lg transition cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
      danger
        ? 'text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30'
        : 'text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700'
    }`}
  >
    {children}
  </button>
);

const ListEditor = ({ items = [], onChange, newItem, renderItem, itemTitle, addLabel }) => {
  const move = (from, to) => {
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange(next);
  };
  const remove = (index) => {
    if (window.confirm('Delete this item?')) onChange(items.filter((_, i) => i !== index));
  };
  const update = (index, patch) =>
    onChange(
      items.map((item, i) => {
        if (i !== index) return item;
        return typeof item === 'object' && item !== null ? { ...item, ...patch } : patch;
      })
    );

  return (
    <div className="space-y-4">
      {items.length === 0 && (
        <p className="text-sm text-gray-400 italic">Nothing here yet. Use the button below to add one.</p>
      )}
      {items.map((item, i) => (
        <div
          key={i}
          className="rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-800/40 p-4"
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <p className="text-sm font-extrabold text-gray-800 dark:text-gray-100 truncate">
              {i + 1}. {itemTitle(item, i)}
            </p>
            <div className="flex items-center gap-0.5 shrink-0">
              <IconButton label="Move up" onClick={() => move(i, i - 1)} disabled={i === 0}>
                <ArrowUpIcon className="h-4 w-4" />
              </IconButton>
              <IconButton label="Move down" onClick={() => move(i, i + 1)} disabled={i === items.length - 1}>
                <ArrowDownIcon className="h-4 w-4" />
              </IconButton>
              <IconButton label="Delete" danger onClick={() => remove(i)}>
                <TrashIcon className="h-4 w-4" />
              </IconButton>
            </div>
          </div>
          {renderItem(item, (patch) => update(i, patch), i)}
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, newItem()])}
        className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition cursor-pointer"
      >
        <PlusIcon className="h-4 w-4" /> {addLabel}
      </button>
    </div>
  );
};

const AdminContent = () => {
  const { language } = useLanguage();

  const t = (key) => {
    if (language === 'en') return key;
    const col = language === 'am' ? 1 : language === 'om' ? 2 : 0;
    const found = adminTexts.find((row) => row[0].toLowerCase() === key.toLowerCase());
    return found ? found[col] : key;
  };

  const { content, refresh } = useContent();
  const [drafts, setDrafts] = useState(() => clone(content));
  const [dirty, setDirty] = useState({});
  const [tab, setTab] = useState('hero');
  const [busy, setBusy] = useState('');
  const [status, setStatus] = useState(null);

  useEffect(() => {
    setDrafts((prev) => {
      const next = { ...prev };
      Object.keys(content).forEach((key) => {
        if (!dirty[key]) next[key] = clone(content[key]);
      });
      return next;
    });
  }, [content]);

  const edit = (section, mutate) => {
    setDrafts((prev) => {
      const next = clone(prev[section] || {});
      mutate(next);
      return { ...prev, [section]: next };
    });
    setDirty((prev) => ({ ...prev, [section]: true }));
  };

  const prepare = (key, data) => {
    const d = clone(data);
    if (key === 'hero') d.slides = (d.slides || []).filter((s) => ((typeof s.title === 'string' ? s.title : s.title?.en) || '').trim() || (s.image || '').trim());
    if (key === 'categories') d.items = (d.items || []).filter((c) => ((typeof c.name === 'string' ? c.name : c.name?.en) || '').trim());
    if (key === 'rooms') d.items = (d.items || []).filter((r) => ((typeof r.name === 'string' ? r.name : r.name?.en) || '').trim());
    if (key === 'about') d.principles = (d.principles || []).filter((p) => ((typeof p.title === 'string' ? p.title : p.title?.en) || '').trim());
    if (key === 'gallery') d.images = (d.images || []).map((u) => String(u).trim()).filter(Boolean);
    if (key === 'footer') d.links = (d.links || []).filter((l) => ((typeof l.label === 'string' ? l.label : l.label?.en) || '').trim());
    return d;
  };

  const finish = async (key, result, data) => {
    setStatus({ key, ...result });
    setDirty((prev) => ({ ...prev, [key]: false }));
    setDrafts((prev) => ({ ...prev, [key]: data }));
    await refresh();
    setBusy('');
    if (result.savedOn === 'server') {
      toast.success('Saved. Visitors will see it after they refresh the page.');
    } else {
      toast.warning('Saved in this browser only.');
    }
  };

  const handleSave = async (key) => {
    setBusy(key);
    // Type in any one language: the empty ones are translated automatically before saving
    const data = prepare(key, await translateMissing(drafts[key]));
    const result = await contentService.saveSection(key, data);
    await finish(key, result, data);
  };

  const handleReset = async (key) => {
    if (!window.confirm('Go back to the original text of this section? Your changes will be removed.')) return;
    setBusy(key);
    const data = clone(DEFAULT_CONTENT[key]);
    const result = await contentService.resetSection(key, data);
    await finish(key, result, data);
  };

  const d = drafts[tab] || {};
  
  const roomLinks = (drafts.rooms?.items || [])
    .filter((r) => {
      const nameVal = typeof r.name === 'string' ? r.name : r.name?.en;
      return (nameVal || '').trim();
    })
    .map((r) => {
      const nameVal = typeof r.name === 'string' ? r.name : r.name?.en;
      return [
        `/book-room?room=${encodeURIComponent(nameVal.trim())}`,
        `Book room: ${nameVal.trim()}`
      ];
    });

  const getLocalized = (val) => {
    if (!val) return '';
    if (typeof val === 'string') return val;
    if (language === 'am' && val.amh) return val.amh;
    if (language === 'om' && val.oro) return val.oro;
    return val.en || val.amh || val.oro || '';
  };

  const renderHero = () => (
    <ListEditor
      items={d.slides}
      addLabel={t('Add slide') || 'Add slide'}
      itemTitle={(s) => getLocalized(s.title) || 'New slide'}
      newItem={() => ({ title: { en: 'New slide', amh: '', oro: '' }, subtitle: { en: '', amh: '', oro: '' }, image: '', link: '/menu', btnText: { en: 'Order Now', amh: '', oro: '' } })}
      onChange={(slides) => edit('hero', (x) => { x.slides = slides; })}
      renderItem={(s, set) => (
        <div className="grid gap-4 md:grid-cols-2">
          <MultiLangField label={t('Title')} values={s.title} onChange={(v) => set({ title: v })} />
          <MultiLangField label={t('Button text')} values={s.btnText} onChange={(v) => set({ btnText: v })} />
          <MultiLangField label={t('Subtitle')} type="textarea" values={s.subtitle} onChange={(v) => set({ subtitle: v })} className="md:col-span-2" />
          <Field label={t('Button link')} hint={t('Choose from the list or type your own')}>
            <TextInput list="site-links" value={s.link} onChange={(v) => set({ link: v })} />
          </Field>
          <Field label={t('Background image link')}>
            <ImageInput value={s.image} onChange={(v) => set({ image: v })} />
          </Field>
        </div>
      )}
    />
  );

  const renderCategories = () => (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <MultiLangField label={t('Small heading')} values={d.eyebrow} onChange={(v) => edit('categories', (x) => { x.eyebrow = v; })} />
        <MultiLangField label={t('Main heading')} values={d.title} onChange={(v) => edit('categories', (x) => { x.title = v; })} />
        <MultiLangField label={t('Top-right link text')} values={d.linkText} onChange={(v) => edit('categories', (x) => { x.linkText = v; })} />
      </div>
      <ListEditor
        items={d.items}
        addLabel={t('Add category tile') || 'Add category tile'}
        itemTitle={(c) => getLocalized(c.name) || 'New tile'}
        newItem={() => ({ name: { en: 'New category', amh: '', oro: '' }, path: '/menu', image: '' })}
        onChange={(items) => edit('categories', (x) => { x.items = items; })}
        renderItem={(c, set) => (
          <div className="grid gap-4 md:grid-cols-3">
            <MultiLangField label={t('Name')} values={c.name} onChange={(v) => set({ name: v })} />
            <Field label={t('Opens (link)')}><TextInput list="site-links" value={c.path} onChange={(v) => set({ path: v })} /></Field>
            <Field label={t('Image link')}><ImageInput value={c.image} onChange={(v) => set({ image: v })} /></Field>
          </div>
        )}
      />
    </div>
  );

  const renderBanner = (key) => {
    const set = (patch) => edit(key, (x) => Object.assign(x, patch));
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <MultiLangField label={t('Small badge text')} values={d.badge} onChange={(v) => set({ badge: v })} />
        <MultiLangField label={t('Button text')} values={d.btnText} onChange={(v) => set({ btnText: v })} />
        <MultiLangField label={t('Title (white part)') || 'Title'} values={d.title} onChange={(v) => set({ title: v })} />
        <MultiLangField label={t('Title (coloured part)') || 'Highlight'} values={d.highlight} onChange={(v) => set({ highlight: v })} />
        <MultiLangField label={t('Description')} type="textarea" values={d.text} onChange={(v) => set({ text: v })} className="md:col-span-2" />
        <Field label={t('Button link')} hint={t('Choose from the list or type your own')}>
          <TextInput list="site-links" value={d.link} onChange={(v) => set({ link: v })} />
        </Field>
        <Field label={t('Background image link')}><ImageInput value={d.image} onChange={(v) => set({ image: v })} /></Field>
      </div>
    );
  };

  const renderRooms = () => (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <MultiLangField label={t('Small heading')} values={d.eyebrow} onChange={(v) => edit('rooms', (x) => { x.eyebrow = v; })} />
        <MultiLangField label={t('Main heading')} values={d.title} onChange={(v) => edit('rooms', (x) => { x.title = v; })} />
        <MultiLangField label={t('Description')} type="textarea" values={d.text} onChange={(v) => edit('rooms', (x) => { x.text = v; })} className="md:col-span-2" />
        <MultiLangField label={t('Top-right link text')} values={d.linkText} onChange={(v) => edit('rooms', (x) => { x.linkText = v; })} />
      </div>
      <ListEditor
        items={d.items}
        addLabel="Add room"
        itemTitle={(r) => getLocalized(r.name) || 'New room'}
        newItem={() => ({ name: { en: 'New room', amh: '', oro: '' }, price: '', capacity: '', features: '', description: { en: '', amh: '', oro: '' }, quantity: '1', image: '', link: '/#contact', btnText: { en: 'Book Now', amh: '', oro: '' } })}
        onChange={(items) => edit('rooms', (x) => { x.items = items; })}
        renderItem={(r, set) => (
          <div className="grid gap-4 md:grid-cols-2">
            <MultiLangField label="Room name" values={r.name} onChange={(v) => set({ name: v })} />
            <Field label="Price"><TextInput value={r.price} onChange={(v) => set({ price: v })} placeholder="1,500 ETB / night" /></Field>
            <MultiLangField label="Room description" type="textarea" values={r.description} onChange={(v) => set({ description: v })} className="md:col-span-2" />
            <Field label="Capacity"><TextInput value={r.capacity} onChange={(v) => set({ capacity: v })} placeholder="2 guests" /></Field>
            <Field label="Rooms available"><TextInput value={r.quantity} onChange={(v) => set({ quantity: v })} placeholder="1" /></Field>
            <Field label="Features"><TextInput value={r.features} onChange={(v) => set({ features: v })} placeholder="Free WiFi, TV, Hot shower" /></Field>
            <MultiLangField label={t('Button text')} values={r.btnText} onChange={(v) => set({ btnText: v })} />
            <Field label={t('Button link')}><TextInput list="site-links" value={r.link} onChange={(v) => set({ link: v })} /></Field>
            <Field label={t('Image link')} className="md:col-span-2"><ImageInput value={r.image} onChange={(v) => set({ image: v })} /></Field>
          </div>
        )}
      />
    </div>
  );

  const renderAbout = () => {
    const set = (patch) => edit('about', (x) => Object.assign(x, patch));
    return (
      <div className="space-y-8">
        <div>
          <h4 className="text-sm font-black text-gray-800 dark:text-gray-100 mb-3">Top heading</h4>
          <div className="grid gap-4">
            <MultiLangField label={t('Small badge text')} values={d.eyebrow} onChange={(v) => set({ eyebrow: v })} />
            <MultiLangField label={t('Main heading')} values={d.title} onChange={(v) => set({ title: v })} />
            <MultiLangField label="Intro text" type="textarea" values={d.text} onChange={(v) => set({ text: v })} />
          </div>
        </div>

        <div>
          <h4 className="text-sm font-black text-gray-800 dark:text-gray-100 mb-3">Story card</h4>
          <div className="grid gap-4">
            <MultiLangField label="Story title" values={d.storyTitle} onChange={(v) => set({ storyTitle: v })} />
            <MultiLangField label="Story text" type="textarea" values={d.story} onChange={(v) => set({ story: v })} />
          </div>
        </div>

        <div>
          <h4 className="text-sm font-black text-gray-800 dark:text-gray-100 mb-3">Photo</h4>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label={t('Image link')} className="md:col-span-2">
              <ImageInput value={d.image} onChange={(v) => set({ image: v })} />
            </Field>
            <MultiLangField label="Small text on the photo" values={d.imageLabel} onChange={(v) => set({ imageLabel: v })} />
            <MultiLangField label="Title on the photo" values={d.imageTitle} onChange={(v) => set({ imageTitle: v })} />
            <Field label="Badge number"><TextInput value={d.badgeValue} onChange={(v) => set({ badgeValue: v })} /></Field>
            <MultiLangField label="Badge text" values={d.badgeLabel} onChange={(v) => set({ badgeLabel: v })} />
          </div>
        </div>

        <div>
          <h4 className="text-sm font-black text-gray-800 dark:text-gray-100 mb-3">Core principles (cards)</h4>
          <div className="mb-4">
            <MultiLangField label={t('Main heading')} values={d.principlesTitle} onChange={(v) => set({ principlesTitle: v })} />
          </div>
          <ListEditor
            items={d.principles}
            addLabel="Add card"
            itemTitle={(p) => getLocalized(p.title) || 'New card'}
            newItem={() => ({ icon: 'star', title: { en: 'New card', amh: '', oro: '' }, text: { en: '', amh: '', oro: '' } })}
            onChange={(principles) => edit('about', (x) => { x.principles = principles; })}
            renderItem={(p, setItem) => (
              <div className="grid gap-4 md:grid-cols-2">
                <MultiLangField label={t('Title')} values={p.title} onChange={(v) => setItem({ title: v })} />
                <Field label="Icon">
                  <select value={p.icon || 'star'} onChange={(e) => setItem({ icon: e.target.value })} className={inputClass}>
                    {ABOUT_ICON_OPTIONS.map(([value, name]) => (
                      <option key={value} value={value}>{name}</option>
                    ))}
                  </select>
                </Field>
                <MultiLangField label={t('Text')} type="textarea" values={p.text} onChange={(v) => setItem({ text: v })} className="md:col-span-2" />
              </div>
            )}
          />
        </div>
      </div>
    );
  };

  const renderGallery = () => (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <MultiLangField label={t('Small heading')} values={d.eyebrow} onChange={(v) => edit('gallery', (x) => { x.eyebrow = v; })} />
        <MultiLangField label={t('Main heading')} values={d.title} onChange={(v) => edit('gallery', (x) => { x.title = v; })} />
      </div>
      <ListEditor
        items={d.images}
        addLabel={t('Add photo') || 'Add photo'}
        itemTitle={(url) => (url ? 'Photo' : 'New photo')}
        newItem={() => ''}
        onChange={(images) => edit('gallery', (x) => { x.images = images; })}
        renderItem={(url, set) => <ImageInput value={url} onChange={(v) => set(v)} />}
      />
    </div>
  );

  const renderFooter = () => {
    const set = (patch) => edit('footer', (x) => Object.assign(x, patch));
    return (
      <div className="space-y-8">
        <div className="grid gap-4 md:grid-cols-2">
          <MultiLangField label={t('Brand name')} values={d.brand} onChange={(v) => set({ brand: v })} />
          <MultiLangField label={t('Description')} type="textarea" values={d.description} onChange={(v) => set({ description: v })} />
        </div>

        <div>
          <h4 className="text-sm font-black text-gray-800 dark:text-gray-100 mb-3">{t('Social media links')}</h4>
          <p className="text-xs text-gray-400 mb-3">{t('Leave a box empty to hide that icon.')}</p>
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Facebook"><TextInput value={d.facebook} onChange={(v) => set({ facebook: v })} placeholder="https://facebook.com/..." /></Field>
            <Field label="X (Twitter)"><TextInput value={d.twitter} onChange={(v) => set({ twitter: v })} placeholder="https://x.com/..." /></Field>
            <Field label="Instagram"><TextInput value={d.instagram} onChange={(v) => set({ instagram: v })} placeholder="https://instagram.com/..." /></Field>
            <Field label="YouTube"><TextInput value={d.youtube} onChange={(v) => set({ youtube: v })} placeholder="https://youtube.com/..." /></Field>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-black text-gray-800 dark:text-gray-100 mb-3">{t('Links column')}</h4>
          <div className="mb-4">
            <MultiLangField label={t('Column heading')} values={d.exploreTitle} onChange={(v) => set({ exploreTitle: v })} />
          </div>
          <ListEditor
            items={d.links}
            addLabel={t('Add link') || 'Add link'}
            itemTitle={(l) => getLocalized(l.label) || 'New link'}
            newItem={() => ({ label: { en: 'New link', amh: '', oro: '' }, path: '/' })}
            onChange={(links) => edit('footer', (x) => { x.links = links; })}
            renderItem={(l, setLink) => (
              <div className="grid gap-4 md:grid-cols-2">
                <MultiLangField label={t('Text')} values={l.label} onChange={(v) => setLink({ label: v })} />
                <Field label={t('Opens (link)')}><TextInput list="site-links" value={l.path} onChange={(v) => setLink({ path: v })} /></Field>
              </div>
            )}
          />
        </div>

        <div>
          <h4 className="text-sm font-black text-gray-800 dark:text-gray-100 mb-3">{t('Contact column')}</h4>
          <div className="grid gap-4 md:grid-cols-2">
            <MultiLangField label={t('Column heading')} values={d.contactTitle} onChange={(v) => set({ contactTitle: v })} />
            <MultiLangField label={t('Address')} values={d.address} onChange={(v) => set({ address: v })} />
            <Field label={t('Phone')}><TextInput value={d.phone} onChange={(v) => set({ phone: v })} /></Field>
            <Field label={t('Email')}><TextInput value={d.email} onChange={(v) => set({ email: v })} /></Field>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-black text-gray-800 dark:text-gray-100 mb-3">{t('Newsletter column')}</h4>
          <div className="grid gap-4 md:grid-cols-2">
            <MultiLangField label={t('Column heading')} values={d.newsletterTitle} onChange={(v) => set({ newsletterTitle: v })} />
            <MultiLangField label={t('Text')} type="textarea" values={d.newsletterText} onChange={(v) => set({ newsletterText: v })} />
          </div>
        </div>

        <div>
          <h4 className="text-sm font-black text-gray-800 dark:text-gray-100 mb-3">{t('Bottom line')}</h4>
          <div className="grid gap-4 md:grid-cols-2">
            <MultiLangField label={t('Copyright text')} values={d.copyright} onChange={(v) => set({ copyright: v })} className="md:col-span-2" />
            <MultiLangField label={t('Privacy link text')} values={d.privacyLabel} onChange={(v) => set({ privacyLabel: v })} />
            <Field label={t('Privacy link (opens)')}><TextInput value={d.privacyLink} onChange={(v) => set({ privacyLink: v })} /></Field>
            <MultiLangField label={t('Terms link text')} values={d.termsLabel} onChange={(v) => set({ termsLabel: v })} />
            <Field label={t('Terms link (opens)')}><TextInput value={d.termsLink} onChange={(v) => set({ termsLink: v })} /></Field>
          </div>
        </div>
      </div>
    );
  };

  const forms = {
    hero: renderHero,
    categories: renderCategories,
    groups: () => renderBanner('groups'),
    events: () => renderBanner('events'),
    rooms: renderRooms,
    about: renderAbout,
    gallery: renderGallery,
    footer: renderFooter
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white tracking-tight">{t('Site Content')}</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 uppercase tracking-wider font-bold">
            {t('Change the website text and photos without touching any code')}
          </p>
        </div>
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-xs font-bold text-emerald-600 hover:underline"
        >
          {t('Open the website')} <ArrowTopRightOnSquareIcon className="h-4 w-4" />
        </a>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
              tab === item.key
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {t(item.label) || item.label}
            {dirty[item.key] ? ' •' : ''}
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm p-5 md:p-8">
        <datalist id="site-links">
          {[...SITE_LINKS, ...roomLinks].map(([path, label]) => (
            <option key={path} value={path}>{label}</option>
          ))}
        </datalist>

        {forms[tab]()}

        {status && status.key === tab && (
          <div
            className={`mt-6 rounded-2xl p-4 text-xs leading-relaxed border ${
              status.savedOn === 'server'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                : 'bg-amber-500/10 border-amber-500/40 text-amber-800 dark:text-amber-300'
            }`}
          >
            {status.savedOn === 'server' ? (
              <>Saved on the server. Visitors see the new content when they refresh the page.</>
            ) : (
              <>
                <b>Saved in this browser only.</b>
              </>
            )}
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-gray-100 dark:border-gray-800 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => handleSave(tab)}
            disabled={busy === tab}
            className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-black font-extrabold text-sm rounded-xl shadow-lg shadow-amber-500/20 transition disabled:opacity-60 cursor-pointer"
          >
            {busy === tab ? 'Saving...' : t('Save changes')}
          </button>
          <button
            type="button"
            onClick={() => handleReset(tab)}
            disabled={busy === tab}
            className="px-5 py-3 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 font-bold text-sm rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition disabled:opacity-60 cursor-pointer"
          >
            {t('Restore original')}
          </button>
          {dirty[tab] && <span className="text-xs font-bold text-amber-600">{t('You have unsaved changes')}</span>}
        </div>
      </div>
    </div>
  );
};

export default AdminContent;