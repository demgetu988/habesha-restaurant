import { useMemo, useState } from 'react';
import { useContent } from '../context/ContentContext';
import RoomCard from '../components/RoomCard';
import SearchViewBar from '../components/SearchViewBar';
import { useTodayAvailability } from '../hooks/useTodayAvailability';

const RoomsPage = () => {
  const { content } = useContent();
  const rooms = content.rooms || {};
  const items = rooms.items || [];
  const availability = useTodayAvailability(items.map((r) => r.name).filter(Boolean));

  const [search, setSearch] = useState('');
  const [view, setView] = useState('grid');

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((r) =>
      [r.name, r.description, r.features, r.price, r.capacity]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [items, search]);

  return (
    <div className="container mx-auto px-4 py-10 space-y-8">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-amber-600 dark:text-amber-400 text-xs font-black uppercase tracking-wider">
          {rooms.eyebrow}
        </span>
        <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white">{rooms.title}</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">{rooms.text}</p>
      </div>

      <SearchViewBar
        value={search}
        onChange={setSearch}
        placeholder="Search rooms (e.g. Deluxe, Wi-Fi, 7,000)"
        view={view}
        onViewChange={setView}
      />

      {items.length === 0 ? (
        <p className="text-center text-gray-400 italic">Rooms are coming soon.</p>
      ) : visible.length === 0 ? (
        <p className="text-center text-gray-400 italic">
          No rooms match &ldquo;{search}&rdquo;. Try another word.
        </p>
      ) : (
        <div
          className={
            view === 'list'
              ? 'flex flex-col gap-6'
              : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8'
          }
        >
          {visible.map((room) => (
            <RoomCard key={room.name} room={room} availability={availability[room.name]} layout={view} />
          ))}
        </div>
      )}
    </div>
  );
};

export default RoomsPage;