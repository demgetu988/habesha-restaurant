import { UserGroupIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import SmartLink from './SmartLink';

// availability: { available: true/false } or undefined (unknown: no badge)
// layout: 'grid' (default) or 'list'
const RoomCard = ({ room, availability, layout = 'grid' }) => {
  const isList = layout === 'list';

  const features = (room.features || '')
    .split(',')
    .map((f) => f.trim())
    .filter(Boolean);

  // Default: open the booking page for this room
  const bookingLink = `/book-room?room=${encodeURIComponent(room.name)}`;
  const target = !room.link || room.link === '/#contact' ? bookingLink : room.link;

  return (
    <div
      className={`bg-white dark:bg-gray-800 rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 border border-gray-100 dark:border-gray-700 flex ${
        isList ? 'flex-col md:flex-row' : 'flex-col'
      }`}
    >
      <div
        className={`relative bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 overflow-hidden ${
          isList ? 'h-52 md:h-auto md:w-80 md:min-h-[14rem] shrink-0' : 'h-52'
        }`}
      >
        {room.image && (
          <img
            src={room.image}
            alt={room.name}
            className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        )}

        {availability && typeof availability.available === 'boolean' && (
          <span
            className={`absolute top-3 left-3 z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black text-white shadow-lg backdrop-blur-sm ${
              availability.available ? 'bg-emerald-600/90' : 'bg-red-600/90'
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-white" />
            {availability.available ? 'Available' : 'Fully booked'}
          </span>
        )}
      </div>

      <div className="p-6 flex flex-col flex-1 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-xl font-black text-gray-900 dark:text-white">{room.name}</h3>
          {room.price && (
            <span className="text-sm font-extrabold text-amber-600 dark:text-amber-400 text-right shrink-0">
              {room.price}
            </span>
          )}
        </div>

        {room.capacity && (
          <p className="flex items-center gap-2 text-xs font-bold text-gray-500 dark:text-gray-400">
            <UserGroupIcon className="h-4 w-4" /> {room.capacity}
          </p>
        )}

        {room.description && (
          <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">{room.description}</p>
        )}

        {features.length > 0 && (
          <ul className={`gap-x-6 gap-y-1.5 ${isList ? 'grid sm:grid-cols-2' : 'space-y-1.5'}`}>
            {features.map((f, i) => (
              <li key={i} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                <CheckCircleIcon className="h-4 w-4 text-emerald-500 shrink-0" /> {f}
              </li>
            ))}
          </ul>
        )}

        <div className="flex-1" />

        {room.btnText && (
          <SmartLink
            to={target}
            className={`mt-2 inline-flex items-center justify-center bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-5 py-3 rounded-xl transition cursor-pointer ${
              isList ? 'md:self-start' : ''
            }`}
          >
            {room.btnText}
          </SmartLink>
        )}
      </div>
    </div>
  );
};

export default RoomCard;