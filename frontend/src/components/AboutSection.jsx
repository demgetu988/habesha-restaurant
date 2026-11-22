import {
  SparklesIcon,
  HeartIcon,
  FireIcon,
  ShieldCheckIcon,
  UserGroupIcon,
  TrophyIcon,
  StarIcon
} from '@heroicons/react/24/outline';

const FoodIcon = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className={className}>
    <path d="M4 4v6M6 4v6M8 4v6M6 10v10M19 4c-1.5 1-2 3-2 5h2v11" />
  </svg>
);

const ICONS = {
  fire: FireIcon,
  sparkles: SparklesIcon,
  heart: HeartIcon,
  shield: ShieldCheckIcon,
  food: FoodIcon,
  community: UserGroupIcon,
  award: TrophyIcon,
  star: StarIcon
};

const GRID_BY_COUNT = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 md:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
};

// Everything shown here comes from Admin > Site Content > About.
export default function AboutSection({ about = {} }) {
  const principles = Array.isArray(about.principles) ? about.principles : [];
  const paragraphs = String(about.story || '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  const gridClass = GRID_BY_COUNT[Math.min(principles.length, 4)] || GRID_BY_COUNT[4];
  const hasStory = Boolean(about.storyTitle) || paragraphs.length > 0;
  const hasPhoto = Boolean(about.image);

  return (
    <section id="about" className="py-24 bg-gray-50 dark:bg-gray-900 transition-colors relative overflow-hidden scroll-mt-24">
      {/* Decorative background glow */}
      <div className="absolute top-1/2 left-0 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-72 h-72 bg-rose-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="container mx-auto px-4 relative z-10 space-y-16">
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center space-y-4">
          {about.eyebrow && (
            <span className="inline-block bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-black px-4 py-1.5 rounded-full uppercase tracking-widest border border-amber-500/20">
              {about.eyebrow}
            </span>
          )}
          <h2 className="text-3xl md:text-5xl font-black text-gray-900 dark:text-white tracking-tight">
            {about.title}
          </h2>
          {about.text && (
            <p className="text-gray-600 dark:text-gray-300 text-base md:text-lg leading-relaxed whitespace-pre-line">
              {about.text}
            </p>
          )}
        </div>

        {/* Story card + photo */}
        {(hasStory || hasPhoto) && (
          <div className={`grid grid-cols-1 gap-12 items-center ${hasStory && hasPhoto ? 'lg:grid-cols-12' : ''}`}>
            {hasStory && (
              <div className={hasPhoto ? 'lg:col-span-6' : 'max-w-3xl mx-auto w-full'}>
                <div className="bg-white dark:bg-gray-800/80 backdrop-blur-xl p-8 rounded-3xl border border-gray-100 dark:border-gray-700/80 shadow-sm space-y-4">
                  {about.storyTitle && (
                    <h3 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-3">
                      <span className="w-2.5 h-8 bg-amber-500 rounded-full shrink-0"></span>
                      {about.storyTitle}
                    </h3>
                  )}
                  {paragraphs.map((p, i) => (
                    <p key={i} className="text-sm md:text-base text-gray-600 dark:text-gray-300 leading-relaxed">
                      {p}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {hasPhoto && (
              <div className={`relative ${hasStory ? 'lg:col-span-6' : 'max-w-3xl mx-auto w-full'}`}>
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white dark:border-gray-800 aspect-[4/3] group bg-gray-200 dark:bg-gray-800">
                  <img
                    src={about.image}
                    alt={about.imageTitle || about.title || 'About us'}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  {(about.imageLabel || about.imageTitle) && (
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-8 pointer-events-none">
                      <div className="text-white space-y-1">
                        {about.imageLabel && (
                          <span className="text-xs font-bold text-amber-400 tracking-wider uppercase">
                            {about.imageLabel}
                          </span>
                        )}
                        {about.imageTitle && <h4 className="text-xl font-black">{about.imageTitle}</h4>}
                      </div>
                    </div>
                  )}
                </div>

                {about.badgeValue && (
                  <div className="absolute -bottom-6 -left-6 bg-amber-500 text-black p-6 rounded-2xl shadow-xl hidden sm:flex flex-col items-center justify-center border-4 border-white dark:border-gray-900">
                    <span className="text-3xl font-black">{about.badgeValue}</span>
                    {about.badgeLabel && (
                      <span className="text-xs font-bold uppercase tracking-wider">{about.badgeLabel}</span>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Core principles */}
        {principles.length > 0 && (
          <div className="space-y-8 pt-6">
            {about.principlesTitle && (
              <h3 className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white text-center">
                {about.principlesTitle}
              </h3>
            )}
            <div className={`grid gap-6 ${gridClass}`}>
              {principles.map((p, i) => {
                const Icon = ICONS[p.icon] || SparklesIcon;
                return (
                  <div
                    key={i}
                    className="bg-white dark:bg-gray-800 rounded-3xl p-8 border border-gray-100 dark:border-gray-700/60 shadow-sm hover:shadow-md transition-all group space-y-4"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h4 className="text-lg font-black text-gray-900 dark:text-white">{p.title}</h4>
                    <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{p.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}