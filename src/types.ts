export type EventCategory = 
  | 'All'
  | 'Concerts'
  | 'Tech & AI'
  | 'Workshops'
  | 'Seminars'
  | 'Festivals'
  | 'Arts & Theater'
  | 'Sports & Fitness';

export interface TicketTier {
  id: string;
  name: string;
  price: number;
  description: string;
  totalCapacity: number;
  availableQuantity: number;
  perks: string[];
}

export interface ScheduleItem {
  time: string;
  title: string;
  speaker?: string;
  description: string;
}

export interface Organizer {
  name: string;
  avatar: string;
  bio: string;
  verified: boolean;
  contactEmail: string;
  rating: number;
  totalEvents: number;
}

export interface EventLocation {
  venueName: string;
  address: string;
  city: string;
  state: string;
  postalCode?: string;
  isVirtual: boolean;
  virtualLink?: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface EventFAQ {
  question: string;
  answer: string;
}

export interface EventItem {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  category: EventCategory;
  image: string;
  bannerImage?: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g. "18:00"
  endDate?: string;
  endTime?: string;
  location: EventLocation;
  price: number; // Base minimum price (0 = Free)
  ticketTiers: TicketTier[];
  organizer: Organizer;
  schedule: ScheduleItem[];
  featured: boolean;
  trending: boolean;
  tags: string[];
  faq: EventFAQ[];
  createdAt: string;
}

export interface BookingAttendee {
  fullName: string;
  email: string;
  phone: string;
  notes?: string;
}

export interface Booking {
  id: string;
  bookingReference: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  eventTime: string;
  eventVenue: string;
  eventCity: string;
  eventImage: string;
  attendee: BookingAttendee;
  ticketTierId: string;
  ticketTierName: string;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  promoCodeUsed?: string;
  status: 'confirmed' | 'cancelled' | 'attended';
  paymentMethod: 'Apple Pay' | 'Google Pay' | 'Credit Card' | 'Free Pass';
  createdAt: string;
  qrCodeData: string;
}

export interface CategoryInfo {
  id: string;
  name: EventCategory;
  icon: string;
  count: number;
  color: string;
  bgGradient: string;
  description: string;
}

export interface FilterState {
  query: string;
  category: EventCategory | 'All';
  dateRange: 'all' | 'today' | 'this_weekend' | 'this_week' | 'this_month';
  priceRange: 'all' | 'free' | 'paid' | 'under50' | 'under100';
  eventType: 'all' | 'in_person' | 'virtual';
  sortBy: 'date_asc' | 'date_desc' | 'price_asc' | 'price_desc' | 'popularity';
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'attendee' | 'organizer' | 'admin';
}

export interface DashboardStats {
  totalRevenue: number;
  totalBookings: number;
  totalEvents: number;
  totalAttendees: number;
  activeEventsCount: number;
  recentBookings: Booking[];
  categoryBreakdown: { category: string; count: number; revenue: number }[];
  ticketSalesByTier: { tier: string; count: number }[];
}
