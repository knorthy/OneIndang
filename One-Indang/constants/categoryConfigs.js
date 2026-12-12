import {
  AGRICULTURE_DATA, AGRICULTURE_FILTERS, AGRICULTURE_GALLERY_IMGS, AGRICULTURE_REVIEWS_DATA,
  CONSTRUCTION_BUSINESSES, CONSTRUCTION_FILTERS, CONSTRUCTION_GALLERY_IMGS, CONSTRUCTION_REVIEWS_DATA,
  EDUCATION_INSTITUTIONS, EDUCATION_FILTERS, EDUCATION_GALLERY_IMGS, EDUCATION_REVIEWS_DATA,
  RETAIL_BUSINESSES, RETAIL_FILTERS, RETAIL_GALLERY_IMGS, RETAIL_REVIEWS_DATA,
  SERVICE_BUSINESSES, SERVICE_FILTERS, SERVICE_GALLERY_IMGS, SERVICE_REVIEWS_DATA,
  TOURISM_DATA, TOURISM_FILTERS, TOURISM_GALLERY_IMGS, TOURISM_REVIEWS_DATA,
  TRANSPORT_HUBS, TRANSPORT_FILTERS, TRANSPORT_GALLERY_IMGS, TRANSPORT_REVIEWS_DATA,
} from './businessData';

// Everything that differs between the business category screens. components/CategoryScreen.jsx
// renders any one of these. Amenity `lib` is 'ion' (Ionicons) or 'mci' (MaterialCommunityIcons).
const share = (verb) => (item) => `${verb} ${item.name} in Indang!`;

export const CONSTRUCTION = {
  key: 'construction',
  title: 'Construction', searchLabel: 'Search materials', searchIcon: 'hammer-outline',
  data: CONSTRUCTION_BUSINESSES, filters: CONSTRUCTION_FILTERS, gallery: CONSTRUCTION_GALLERY_IMGS, reviews: CONSTRUCTION_REVIEWS_DATA,
  verifiedIcon: 'construct', ratingSuffix: 'Verified',
  amenities: [
    { lib: 'ion', icon: 'business-outline', text: (i) => `${i.beds} Office` },
    { lib: 'mci', icon: 'truck-cargo-container', text: () => 'Delivery' },
    { lib: 'mci', icon: 'vector-square', text: (i) => `${i.sqft} sqft` },
  ],
  aboutTitle: 'Description', about: (i) => `${i.sub}. Providing top-tier construction solutions in Indang. Reliable service and quality materials for every project.`,
  contactTitle: 'Manager / Agent', avatarSeed: 'const', agentFallback: 'Manager', agentRole: 'Listing Representative', callIcon: 'call',
  priceLabel: 'Service Fee / Min', priceUnit: '/est', cta: 'Call Now', ctaTone: 'primary', shareMessage: share('Check out'),
};

export const EDUCATION = {
  key: 'education',
  title: 'Education', searchLabel: 'Search schools or levels', searchIcon: 'search',
  data: EDUCATION_INSTITUTIONS, filters: EDUCATION_FILTERS, gallery: EDUCATION_GALLERY_IMGS, reviews: EDUCATION_REVIEWS_DATA,
  verifiedIcon: 'school', ratingSuffix: 'Rating',
  amenities: [
    { lib: 'ion', icon: 'book-outline', text: (i) => `${i.beds} Rooms` },
    { lib: 'mci', icon: 'shield-check-outline', text: () => 'Accredited' },
    { lib: 'mci', icon: 'vector-square', text: (i) => `${i.sqft} sqft` },
  ],
  aboutTitle: 'About Institution', about: (i) => `${i.sub}. A cornerstone of the Indang community, providing quality education and fostering growth for students in the region.`,
  contactTitle: 'Contact Person', avatarSeed: 'edu', agentFallback: 'Admin', agentRole: 'Administrative Officer', callIcon: 'call-outline',
  priceLabel: 'Est. Tuition', priceUnit: '/sem', cta: 'Call to Inquire', ctaTone: 'primary', shareMessage: share('Check out'),
};

export const RETAIL = {
  key: 'retail',
  title: 'Retail', searchLabel: 'Search shops', searchIcon: 'cart-outline',
  data: RETAIL_BUSINESSES, filters: RETAIL_FILTERS, gallery: RETAIL_GALLERY_IMGS, reviews: RETAIL_REVIEWS_DATA,
  verifiedIcon: 'shield-checkmark', ratingSuffix: 'Verified',
  amenities: [
    { lib: 'ion', icon: 'cart-outline', text: () => 'Shopping' },
    { lib: 'mci', icon: 'moped-outline', text: () => 'Delivery' },
    { lib: 'mci', icon: 'vector-square', text: (i) => `${i.sqft} sqft` },
  ],
  aboutTitle: 'Shop Information', about: (i) => `${i.sub}. One of the primary retail hubs in Indang, known for quality products and excellent customer service.`,
  contactTitle: 'Store Manager', avatarSeed: 'retail', agentFallback: 'Manager', agentRole: 'Customer Service Lead', callIcon: 'call-outline',
  priceLabel: 'Pricing Level', pricePlain: true, cta: 'Call Store', ctaTone: 'accent', shareMessage: share('Shop at'),
};

export const TOURISM = {
  key: 'tourism',
  title: 'Tourism', searchLabel: 'Search attractions', searchIcon: 'map-outline',
  data: TOURISM_DATA, filters: TOURISM_FILTERS, gallery: TOURISM_GALLERY_IMGS, reviews: TOURISM_REVIEWS_DATA,
  verifiedIcon: 'shield-checkmark', ratingSuffix: 'Rating', accentBorder: 'earthSoft', locationIconTone: 'earth',
  amenities: [
    { lib: 'ion', icon: 'leaf-outline', text: () => 'Eco-Tourism' },
    { lib: 'mci', icon: 'clock-outline', text: (i) => i.time },
    { lib: 'mci', icon: 'account-group-outline', text: (i) => i.guests },
  ],
  aboutTitle: 'Attraction Info', about: (i) => `${i.sub}. Discover the beauty and history of Indang through this ${i.category?.toLowerCase()} destination. A must-visit for travelers seeking relaxation and culture.`,
  contactTitle: 'Tourism Contact', avatarSeed: 'tour', agentFallback: 'Admin', agentRole: 'Tourism Representative', callIcon: 'call-outline',
  priceLabel: 'Entrance Fee', priceUnit: '/person', cta: 'Call to Visit', ctaTone: 'accent', shareMessage: share('Visit'),
};

export const SERVICES = {
  key: 'services',
  title: 'Services', searchLabel: 'Search for a service', searchIcon: 'search-outline',
  data: SERVICE_BUSINESSES, filters: SERVICE_FILTERS, gallery: SERVICE_GALLERY_IMGS, reviews: SERVICE_REVIEWS_DATA,
  verifiedIcon: 'shield-checkmark', ratingSuffix: 'Rating',
  amenities: [
    { lib: 'ion', icon: 'time-outline', text: (i) => i.time },
    { lib: 'mci', icon: 'shield-check-outline', text: () => 'Verified' },
    { lib: 'mci', icon: 'account-group-outline', text: (i) => i.staff },
  ],
  aboutTitle: 'Service Description', about: (i) => `${i.sub}. Providing reliable ${i.category?.toLowerCase()} services to the residents of Indang. Known for professional handling and quick turnaround times.`,
  contactTitle: 'Service Representative', avatarSeed: 'service', agentFallback: 'Staff', agentRole: 'Primary Contact', callIcon: 'call-outline',
  priceLabel: 'Starting at', priceUnit: '/fee', cta: 'Call to Book', ctaTone: 'accent', shareMessage: (i) => `Check out ${i.name} services in Indang!`,
};

export const TRANSPORT = {
  key: 'transport',
  title: 'Transport', searchLabel: 'Search routes or terminals', searchIcon: 'bus-outline',
  data: TRANSPORT_HUBS, filters: TRANSPORT_FILTERS, gallery: TRANSPORT_GALLERY_IMGS, reviews: TRANSPORT_REVIEWS_DATA,
  verifiedIcon: 'navigate', ratingSuffix: 'Rating', locationIconTone: 'earth',
  amenities: [
    { lib: 'ion', icon: 'map-outline', text: () => 'Routes' },
    { lib: 'mci', icon: 'clock-outline', text: (i) => i.time },
    { lib: 'mci', icon: 'account-group-outline', text: (i) => i.capacity },
  ],
  aboutTitle: 'Hub Info', about: (i) => `${i.sub}. Reliable transport node in Indang, providing essential connectivity for locals and tourists alike.`,
  contactTitle: 'Dispatch Contact', avatarSeed: 'trans', agentFallback: 'Dispatcher', agentRole: 'Supervisor', callIcon: 'call-outline',
  priceLabel: 'Base Fare', priceUnit: '/start', cta: 'Call to Book', ctaTone: 'accent', shareMessage: share('Travel via'),
};

export const AGRICULTURE = {
  key: 'agriculture',
  title: 'Agriculture', searchLabel: 'Search Indang farms', searchIcon: 'search',
  data: AGRICULTURE_DATA, filters: AGRICULTURE_FILTERS, gallery: AGRICULTURE_GALLERY_IMGS, reviews: AGRICULTURE_REVIEWS_DATA,
  filterField: 'type', verifiedIcon: 'checkmark-circle', ratingSuffix: 'Verified', addressSuffix: ', Indang, Cavite', sms: true,
  amenities: [
    { lib: 'ion', icon: 'flower-outline', text: (i) => i.type || 'N/A' },
    { lib: 'mci', icon: 'map-marker-distance', text: (i) => i.distance || 'N/A' },
    { lib: 'mci', icon: 'arrow-expand-all', text: (i) => (i.sqft ? `${i.sqft} sqft` : 'N/A') },
  ],
  aboutTitle: 'Description', about: (i) => `${i.sub}. This facility is a primary part of Indang's agricultural heritage. Lush greenery, fresh produce, and a relaxing environment awaits you.`,
  contactTitle: 'Farm Coordinator', avatarSeed: 'agri', agentFallback: 'Unknown Agent', agentRole: 'Agricultural Lead', callIcon: 'call-outline',
  priceLabel: 'Starting Price', priceUnit: '/visit', cta: 'Call to Inquire', ctaTone: 'accent', shareMessage: (i) => `Check out ${i.name} in Indang, Cavite!`,
};

// Detail screens receive only a key in the route params, so they look the config up here.
export const CATEGORY_CONFIGS = Object.fromEntries(
  [CONSTRUCTION, EDUCATION, RETAIL, TOURISM, SERVICES, TRANSPORT, AGRICULTURE].map((c) => [c.key, c])
);
