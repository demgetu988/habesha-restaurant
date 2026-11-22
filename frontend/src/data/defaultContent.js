// Built-in website content. It is shown until the admin changes a section in Admin > Site Content.
// You normally never edit this file: use the admin page instead.
export const DEFAULT_CONTENT = {
  hero: {
    slides: [
      { title: 'Welcome to Habesha Restaurant', subtitle: 'Good Food • Great Time • Ethiopian Taste', image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1600', link: '/menu', btnText: 'Order Now' },
      { title: 'Fresh & Tasty', subtitle: 'Prepared with love by our chefs', image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1600', link: '/menu', btnText: 'Order Now' },
      { title: 'Functions & Groups', subtitle: 'Experience traditional Ethiopian dining and warm hospitality', image: 'https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=1600', link: '/functions-groups', btnText: 'Explore Packages' },
      { title: 'Rich Traditions', subtitle: 'Enjoy your meals alongside aromatic Buna rituals and local customs', image: 'https://images.unsplash.com/photo-1541532713592-79a0317b6b77?w=1600', link: '/menu', btnText: 'View Our Menu' },
      { title: 'Aromatic Ceremonies', subtitle: 'Savor the legacy of the perfect clay-pot Jebena coffee pouring', image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=1600', link: '/music-events', btnText: 'View Events' }
    ]
  },
  categories: {
    eyebrow: 'Quick Navigation',
    title: 'Explore Menu Categories',
    linkText: 'View Full Menu',
    items: [
      { name: 'All Dishes', path: '/menu', image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800' },
      { name: 'Beef & Mains', path: '/menu?category=beef%20dishes', image: 'https://images.unsplash.com/photo-1541532713592-79a0317b6b77?w=800' },
      { name: 'Breakfast', path: '/menu?category=breakfast', image: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=800' },
      { name: 'Drinks & Buna', path: '/menu?category=hot%20drinks', image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800' },
      { name: 'Desserts', path: '/menu?category=dessert', image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=800' }
    ]
  },
  groups: {
    badge: 'Group Bookings',
    title: 'Functions &',
    highlight: 'Private Groups',
    text: 'Bring your community, friends, and family together around our rich, collaborative traditional dining setups. Host beautiful family ceremonies, corporate meetings, and large gatherings over premium shared platters.',
    btnText: 'Explore Packages',
    link: '/functions-groups',
    image: 'https://images.unsplash.com/photo-1543007630-9710e4a00a20?w=1200'
  },
  events: {
    badge: 'Live Entertainment',
    title: 'Cultural Festivals &',
    highlight: 'Live Music',
    text: 'Immerse yourself in authentic cultural dance festivals, live acoustics, and festive weekend showcases. Savor exceptional dishes alongside outstanding rhythmic displays and traditional restaurant vibes.',
    btnText: 'View Event Calendar',
    link: '/music-events',
    image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200'
  },
     rooms: {
    eyebrow: 'Stay With Us',
    title: 'Our Rooms',
    text: 'Comfortable rooms next to the restaurant, so you can enjoy good food and a good night’s rest in one place.',
    linkText: 'View All Rooms',
    items: [
      { name: 'Single Room', price: '4,500 ETB / night', capacity: '1 guest', features: 'Free Wi-Fi, Smart TV, Air Conditioning, Private Bathroom, Coffee and Tea Facilities, Mini Refrigerator, Comfortable Beds, Room Service, Secure Room Access', description: 'A comfortable room designed for one guest, featuring a single bed and essential facilities.', image: '/images/single.jpg', link: '/#contact', btnText: 'Book Now' },
      { name: 'Double Room', price: '5,000 ETB / night', capacity: '2 guests', features: 'Free Wi-Fi, Smart TV, Air Conditioning, Private Bathroom, Coffee and Tea Facilities, Mini Refrigerator, Comfortable Beds, Room Service, Secure Room Access', description: 'A room equipped with one double bed, suitable for two guests sharing a bed.', image: '/images/double.jpg', link: '/#contact', btnText: 'Book Now' },
      { name: 'Twin Room', price: '5,500 ETB / night', capacity: '2 guests', features: 'Free Wi-Fi, Smart TV, Air Conditioning, Private Bathroom, Coffee and Tea Facilities, Mini Refrigerator, Comfortable Beds, Room Service, Secure Room Access', description: 'A room featuring two separate single beds, ideal for friends or colleagues.', image: '/images/twin.jpg', link: '/#contact', btnText: 'Book Now' },
      { name: 'Standard Room', price: '6,000 ETB / night', capacity: '', features: 'Free Wi-Fi, Smart TV, Air Conditioning, Private Bathroom, Coffee and Tea Facilities, Mini Refrigerator, Comfortable Beds, Room Service, Secure Room Access', description: 'An affordable and comfortable room with basic facilities for a pleasant stay.', image: '/images/standard.jpg', link: '/#contact', btnText: 'Book Now' },
      { name: 'Deluxe Room', price: '7,000 ETB / night', capacity: '', features: 'Free Wi-Fi, Smart TV, Air Conditioning, Private Bathroom, Coffee and Tea Facilities, Mini Refrigerator, Comfortable Beds, Room Service, Secure Room Access', description: 'A spacious and stylish room offering premium furniture, comfortable bedding, and modern amenities.', image: '/images/deluxe.jpg', link: '/#contact', btnText: 'Book Now' },
      { name: 'Executive Room', price: '7,500 ETB / night', capacity: '', features: 'Free Wi-Fi, Smart TV, Air Conditioning, Private Bathroom, Coffee and Tea Facilities, Mini Refrigerator, Comfortable Beds, Room Service, Secure Room Access', description: 'A premium room designed for business travelers, featuring a workspace and additional comfort.', image: '/images/executive.jpg', link: '/#contact', btnText: 'Book Now' },
      { name: 'Suite Room', price: '8,500 ETB / night', capacity: '', features: 'Free Wi-Fi, Smart TV, Air Conditioning, Private Bathroom, Coffee and Tea Facilities, Mini Refrigerator, Comfortable Beds, Room Service, Secure Room Access', description: 'A luxurious room with separate bedroom and living areas, offering extra space and comfort.', image: '/images/suite.jpg', link: '/#contact', btnText: 'Book Now' },
      { name: 'Junior Suite', price: '10,000 ETB / night', capacity: '', features: 'Free Wi-Fi, Smart TV, Air Conditioning, Private Bathroom, Coffee and Tea Facilities, Mini Refrigerator, Comfortable Beds, Room Service, Secure Room Access', description: 'A spacious room combining sleeping and sitting areas in an elegant open-plan design.', image: '/images/junior-suite.jpg', link: '/#contact', btnText: 'Book Now' },
    ]
  },
      about: {
    eyebrow: 'Our Heritage & Story',
    title: 'Rooted in Tradition, Crafted with Passion',
    text: 'Welcome to RestoApp, where age-old Habesha culinary traditions meet modern hospitality. We bring families and communities together over shared platters, rich aromas, and timeless culture.',
    storyTitle: 'The Art of Habesha Dining',
    story: 'In our culture, eating is more than just a meal—it is a sacred act of sharing, unity, and love. From hand-mixed teff batter fermented to absolute perfection, to slow-simmered doro wat cooked for hours, every recipe tells a story of our heritage.\n\nWhether you are joining us for a cozy family dinner or booking a private large-group Ma’add celebration, we ensure every guest experiences true warmth.',
    image: 'https://images.unsplash.com/photo-1543007630-9710e4a00a20?w=1200',
    imageLabel: 'Authentic Experience',
    imageTitle: 'Shared Mesob Platters & Ceremonial Coffee',
    badgeValue: '100%',
    badgeLabel: 'Authentic Taste',
    principlesTitle: 'Our Core Principles',
    principles: [
      { icon: 'fire', title: 'Authentic Wats & Spices', text: 'Prepared daily using authentic berbere, niter kibbeh, and freshly sourced organic ingredients.' },
      { icon: 'sparkles', title: 'Traditional Mesob Setup', text: 'Embracing communal dining culture around hand-woven baskets and premium sourdough injera.' },
      { icon: 'heart', title: 'Tableside Coffee Ceremony', text: 'Complete your culinary journey with our aromatic, freshly roasted traditional Buna experience.' },
      { icon: 'shield', title: 'Warm Habesha Hospitality', text: 'Dedicated to providing a welcoming, family-friendly environment filled with genuine care.' }
    ]
  },
  gallery: {
    eyebrow: 'Visual Experience',
    title: 'Our Gallery',
    images: [
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800',
      'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800',
      'https://images.unsplash.com/photo-1541532713592-79a0317b6b77?w=800',
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800',
      'https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=800'
    ]
  },
  footer: {
    brand: 'RestoApp',
    description: 'Celebrating rich Habesha traditions through authentic shared platters, aromatic coffee ceremonies, and warm hospitality.',
    facebook: '#',
    twitter: '#',
    instagram: '#',
    youtube: '#',
    exploreTitle: 'Explore',
    links: [
      { label: 'Our Full Menu', path: '/menu' },
      { label: 'Functions & Groups', path: '/functions-groups' },
      { label: 'Rooms', path: '/rooms' },
      { label: 'Book a Table', path: '/reservation' },
      { label: 'Our Heritage', path: '/#about' }
    ],
    contactTitle: 'Contact Us',
    address: 'Jimma Town (Mendera Kochi) & Adama, Ethiopia',
    phone: '+251 900 000 000',
    email: 'contact@restoapp.et',
    newsletterTitle: 'Newsletter',
    newsletterText: 'Subscribe to receive exclusive package promotions, traditional recipe updates, and holiday specials.',
    copyright: '© 2026 RestoApp. All rights reserved. Built with passion & culture. Demis Getu',
    privacyLabel: 'Privacy Policy',
    privacyLink: '#',
    termsLabel: 'Terms of Service',
    termsLink: '#'
  }
};