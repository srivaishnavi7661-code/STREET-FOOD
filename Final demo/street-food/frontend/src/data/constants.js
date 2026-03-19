// Status configuration for vendor badges and map markers
export const STATUS_CFG = {
    Open: { pin: '#FF6B00', ring: '#10B981', badge: 'sp-open', dot: 'sp-dot-open' },
    Busy: { pin: '#F59E0B', ring: '#F59E0B', badge: 'sp-busy', dot: 'sp-dot-busy' },
    Closed: { pin: '#6B7280', ring: '#EF4444', badge: 'sp-closed', dot: 'sp-dot-closed' },
};

// Hyderabad coordinates
export const HYDERABAD_COORDS = [17.3850, 78.4867];

// OpenStreetMap configuration
export const OSM_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
export const OSM_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank">OpenStreetMap</a> contributors';

// Vendor data with real Hyderabad GPS coordinates
export const VENDORS = [
    {
        id: 1,
        name: 'Ramesh Dosa Corner',
        emoji: '🥞',
        cuisine: 'South Indian',
        location: 'Abids, Hyderabad',
        coords: [17.3850, 78.4867],
        status: 'Open',
        rating: 4.8,
        reviews: 312,
        distance: '0.3 km',
        tags: ['Dosa', 'Idli', 'Chutney'],
        price: 'Rs.30-80',
        hours: '6AM-10PM',
        speciality: 'Masala Dosa',
        bgColor: '#2D1F0E',
    },
    {
        id: 2,
        name: 'Chaat Bhandaar',
        emoji: '🍽',
        cuisine: 'Chaat',
        location: 'Banjara Hills, Hyderabad',
        coords: [17.4126, 78.4483],
        status: 'Open',
        rating: 4.6,
        reviews: 189,
        distance: '1.2 km',
        tags: ['Pani Puri', 'Bhel', 'Sev Puri'],
        price: 'Rs.20-60',
        hours: '3PM-11PM',
        speciality: 'Pani Puri',
        bgColor: '#1A2D1A',
    },
    {
        id: 3,
        name: 'Sultan Biryani Pot',
        emoji: '🍚',
        cuisine: 'Biryani',
        location: 'Old City, Hyderabad',
        coords: [17.3600, 78.4740],
        status: 'Busy',
        rating: 4.9,
        reviews: 541,
        distance: '2.4 km',
        tags: ['Biryani', 'Haleem', 'Kebab'],
        price: 'Rs.80-180',
        hours: '12PM-3AM',
        speciality: 'Mutton Biryani',
        bgColor: '#2D1A0E',
    },
    {
        id: 4,
        name: 'Ice Cream Gadi',
        emoji: '🍦',
        cuisine: 'Desserts',
        location: 'Jubilee Hills, Hyderabad',
        coords: [17.4310, 78.4050],
        status: 'Closed',
        rating: 4.4,
        reviews: 98,
        distance: '0.8 km',
        tags: ['Ice Cream', 'Kulfi', 'Falooda'],
        price: 'Rs.25-90',
        hours: '4PM-12AM',
        speciality: 'Rose Falooda',
        bgColor: '#1A1A2D',
    },
    {
        id: 5,
        name: 'Mirchi Bajji Wala',
        emoji: '🌶',
        cuisine: 'Snacks',
        location: 'Secunderabad, Hyderabad',
        coords: [17.4399, 78.4983],
        status: 'Open',
        rating: 4.7,
        reviews: 267,
        distance: '3.1 km',
        tags: ['Bajji', 'Pakoda', 'Vada'],
        price: 'Rs.10-40',
        hours: '5PM-11PM',
        speciality: 'Stuffed Bajji',
        bgColor: '#2D0E0E',
    },
    {
        id: 6,
        name: 'Chai Pe Charcha',
        emoji: '☕',
        cuisine: 'Beverages',
        location: 'HITEC City, Hyderabad',
        coords: [17.4477, 78.3760],
        status: 'Open',
        rating: 4.5,
        reviews: 423,
        distance: '4.5 km',
        tags: ['Chai', 'Coffee', 'Lassi'],
        price: 'Rs.15-50',
        hours: '7AM-11PM',
        speciality: 'Irani Chai',
        bgColor: '#1A1210',
    },
    {
        id: 7,
        name: 'Pesarattu House',
        emoji: '🫔',
        cuisine: 'South Indian',
        location: 'Kukatpally, Hyderabad',
        coords: [17.3950, 78.4610],
        status: 'Busy',
        rating: 4.3,
        reviews: 156,
        distance: '1.8 km',
        tags: ['Pesarattu', 'Upma', 'Chutney'],
        price: 'Rs.40-80',
        hours: '7AM-12PM',
        speciality: 'Pesarattu',
        bgColor: '#1A2D1A',
    },
    {
        id: 8,
        name: 'Goli Vada Pav',
        emoji: '🥪',
        cuisine: 'Fast Food',
        location: 'Ameerpet, Hyderabad',
        coords: [17.3720, 78.4910],
        status: 'Open',
        rating: 4.1,
        reviews: 89,
        distance: '2.0 km',
        tags: ['Vada Pav', 'Frankie', 'Puff'],
        price: 'Rs.20-50',
        hours: '10AM-10PM',
        speciality: 'Spicy Vada Pav',
        bgColor: '#2D1A0E',
    },
];

// Community posts data
export const POSTS = [
    {
        id: 1,
        user: 'Priya S.',
        avatar: '🧕',
        color: '#7C3AED',
        time: '2h ago',
        vendor: 'Sultan Biryani Pot',
        content: 'This biryani is UNREAL. Been coming here for 5 years and it never disappoints!',
        emoji: '🍚',
        bgColor: '#2D1A0E',
        likes: 47,
        comments: 12,
    },
    {
        id: 2,
        user: 'Arjun K.',
        avatar: '👩',
        color: '#2563EB',
        time: '4h ago',
        vendor: 'Chaat Bhandaar',
        content: 'Rainy evening + pani puri = perfect Sunday! The mint-coriander water is amazing. Ask for extra spicy!',
        emoji: '🍽',
        bgColor: '#1A2D1A',
        likes: 89,
        comments: 23,
    },
    {
        id: 3,
        user: 'Meera T.',
        avatar: '👤',
        color: '#16A34A',
        time: '6h ago',
        vendor: 'Ramesh Dosa Corner',
        content: "Got here at 7AM before the crowd. Paper dosa the size of my arm! So crispy and fresh.",
        emoji: '🥞',
        bgColor: '#2D1F0E',
        likes: 134,
        comments: 31,
    },
];

// Menu items by vendor ID
export const MENU_ITEMS = {
    1: [
        { name: 'Masala Dosa', price: 'Rs.60', emoji: '🥞', desc: 'Crispy dosa with spiced potato filling' },
        { name: 'Idli Sambar', price: 'Rs.40', emoji: '🫔', desc: 'Fluffy idlis with fresh sambar' },
        { name: 'Ghee Roast', price: 'Rs.80', emoji: '🧈', desc: 'Extra ghee golden dosa' },
        { name: 'Upma', price: 'Rs.30', emoji: '🥣', desc: 'Semolina cooked with veggies' },
        { name: 'Vada', price: 'Rs.35', emoji: '🍩', desc: 'Crispy lentil donuts' },
        { name: 'Uttapam', price: 'Rs.50', emoji: '🥘', desc: 'Thick savory pancake' },
    ],
};

// Comments data
export const COMMENTS = [
    { id: 1, user: 'Vikram P.', avatar: '👨', color: '#DC2626', time: '1 day ago', text: 'Came here after seeing this profile - absolutely worth it! The masala dosa was perfection.', likes: 24 },
    { id: 2, user: 'Deepa M.', avatar: '👩', color: '#7C3AED', time: '3 days ago', text: 'Every single morning before work. Ramesh uncle remembers my order after just 2 visits!', likes: 18 },
    { id: 3, user: 'Rohit S.', avatar: '👤', color: '#2563EB', time: '1 week ago', text: 'The ghee roast dosa is an absolute beast. Drove 15km just for this. No regrets.', likes: 41 },
];

// Category options for add vendor
export const CATEGORIES = [
    { emoji: '🥘', name: 'South Indian' },
    { emoji: '🍽', name: 'Chaat' },
    { emoji: '🍚', name: 'Biryani' },
    { emoji: '🌶', name: 'Snacks' },
    { emoji: '🍦', name: 'Desserts' },
    { emoji: '☕', name: 'Beverages' },
    { emoji: '🥪', name: 'Fast Food' },
    { emoji: '🍡', name: 'Street Sweets' },
];

// Trending foods
export const TRENDING_FOODS = [
    'Masala Dosa',
    'Pani Puri',
    'Mutton Biryani',
    'Mirchi Bajji',
    'Irani Chai',
    'Kulfi Falooda',
];

// Search tags
export const SEARCH_TAGS = ['All', 'Biryani', 'Chaat', 'Dosa', 'Desserts', 'Beverages', 'Snacks'];

// User activities
export const ACTIVITIES = [
    { icon: '📸', color: 'rgba(124,58,237,.2)', text: 'You uploaded 3 photos at Sultan Biryani Pot', time: '2h ago' },
    { icon: '⭐', color: 'rgba(245,158,11,.2)', text: 'You rated Chaat Bhandaar — 5 stars', time: '1 day ago' },
    { icon: '💬', color: 'rgba(22,163,74,.2)', text: 'You commented on Ramesh Dosa Corner', time: '2 days ago' },
    { icon: '❤', color: 'rgba(220,38,38,.2)', text: 'You saved Mirchi Bajji Wala to favorites', time: '3 days ago' },
    { icon: '📍', color: 'rgba(255,107,0,.2)', text: 'You added Chai Pe Charcha to the platform', time: '1 week ago' },
];