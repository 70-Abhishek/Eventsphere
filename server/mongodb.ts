import mongoose, { Schema, Document } from 'mongoose';
import { EventItem, Booking, CategoryInfo, DashboardStats } from '../src/types';

// ==========================================
// Mongoose Schemas & Models
// ==========================================

const TicketTierSchema = new Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  description: { type: String, default: '' },
  totalCapacity: { type: Number, required: true },
  availableQuantity: { type: Number, required: true },
  perks: [{ type: String }]
}, { _id: false });

const ScheduleItemSchema = new Schema({
  time: { type: String, required: true },
  title: { type: String, required: true },
  speaker: { type: String },
  description: { type: String, default: '' }
}, { _id: false });

const OrganizerSchema = new Schema({
  name: { type: String, required: true },
  avatar: { type: String, default: '' },
  bio: { type: String, default: '' },
  verified: { type: Boolean, default: true },
  contactEmail: { type: String, default: '' },
  rating: { type: Number, default: 4.9 },
  totalEvents: { type: Number, default: 1 }
}, { _id: false });

const EventLocationSchema = new Schema({
  venueName: { type: String, required: true },
  address: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  postalCode: { type: String },
  isVirtual: { type: Boolean, default: false },
  virtualLink: { type: String },
  coordinates: {
    lat: { type: Number },
    lng: { type: Number }
  }
}, { _id: false });

const EventFAQSchema = new Schema({
  question: { type: String, required: true },
  answer: { type: String, required: true }
}, { _id: false });

const EventSchema = new Schema({
  id: { type: String, required: true, unique: true, index: true },
  title: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  shortDescription: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  image: { type: String, required: true },
  bannerImage: { type: String },
  date: { type: String, required: true },
  time: { type: String, required: true },
  endDate: { type: String },
  endTime: { type: String },
  price: { type: Number, required: true },
  location: { type: EventLocationSchema, required: true },
  ticketTiers: [TicketTierSchema],
  organizer: { type: OrganizerSchema, required: true },
  schedule: [ScheduleItemSchema],
  featured: { type: Boolean, default: false },
  trending: { type: Boolean, default: false },
  tags: [{ type: String }],
  faq: [EventFAQSchema],
  createdAt: { type: String, default: () => new Date().toISOString() }
}, {
  timestamps: true,
  toJSON: {
    transform: (_, ret) => {
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
});

const BookingAttendeeSchema = new Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  notes: { type: String }
}, { _id: false });

const BookingSchema = new Schema({
  id: { type: String, required: true, unique: true, index: true },
  bookingReference: { type: String, required: true, unique: true, index: true },
  eventId: { type: String, required: true },
  eventTitle: { type: String, required: true },
  eventDate: { type: String, required: true },
  eventTime: { type: String, required: true },
  eventVenue: { type: String, required: true },
  eventCity: { type: String, required: true },
  eventImage: { type: String, required: true },
  attendee: { type: BookingAttendeeSchema, required: true },
  ticketTierId: { type: String, required: true },
  ticketTierName: { type: String, required: true },
  quantity: { type: Number, required: true },
  unitPrice: { type: Number, required: true },
  discountAmount: { type: Number, default: 0 },
  taxAmount: { type: Number, default: 0 },
  totalAmount: { type: Number, required: true },
  promoCodeUsed: { type: String },
  status: { type: String, enum: ['confirmed', 'cancelled', 'attended'], default: 'confirmed' },
  paymentMethod: { type: String, required: true },
  createdAt: { type: String, default: () => new Date().toISOString() },
  qrCodeData: { type: String, required: true }
}, {
  timestamps: true,
  toJSON: {
    transform: (_, ret) => {
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
});

export const EventModel: mongoose.Model<any> = mongoose.models.Event || mongoose.model<any>('Event', EventSchema);
export const BookingModel: mongoose.Model<any> = mongoose.models.Booking || mongoose.model<any>('Booking', BookingSchema);

// ==========================================
// Seed Data with INR (₹) Pricing
// ==========================================

export const initialEventsData: EventItem[] = [
  {
    id: 'evt-1',
    title: 'Horizon Neon: Electronic Music & Light Festival',
    slug: 'horizon-neon-festival-2026',
    category: 'Concerts',
    shortDescription: 'An immersive 2-day outdoor electronic audio-visual festival featuring world-class DJs, laser installations, and food trucks.',
    description: 'Step into a world of pulsing rhythms, cybernetic light sculptures, and transcendent soundscapes. Horizon Neon 2026 brings together 18 international electronic artists across 3 custom-built geometric stages. Experience spatial 360 audio, interactive bioluminescent art installations, artisanal craft food avenues, and a dedicated chillout sanctuary.',
    image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1200&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1600&q=80',
    date: '2026-09-12',
    time: '17:00',
    endDate: '2026-09-13',
    endTime: '02:00',
    price: 1499,
    location: {
      venueName: 'Bayfront Amphitheater & Art Grounds',
      address: '1000 Waterfront Blvd',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560001',
      isVirtual: false,
      coordinates: { lat: 12.9716, lng: 77.5946 }
    },
    ticketTiers: [
      {
        id: 'tier-1a',
        name: 'Early Bird General Admission',
        price: 1499,
        description: 'Full festival access to all 3 stages, food village, and art installations.',
        totalCapacity: 300,
        availableQuantity: 42,
        perks: ['Access to all 3 stages', 'Official festival wristband', 'Commemorative digital pass']
      },
      {
        id: 'tier-1b',
        name: 'VIP Neon Experience',
        price: 3499,
        description: 'Elevated viewing platforms, express fast-track entrance, private air-conditioned lounges, and complimentary cocktail voucher.',
        totalCapacity: 150,
        availableQuantity: 28,
        perks: ['Fast-track VIP entrance', 'Elevated viewing decks', 'Dedicated private bars & restrooms', '2 Complimentary drinks', 'Exclusive merch pack']
      },
      {
        id: 'tier-1c',
        name: 'Backstage Ultra Lounge Pass',
        price: 6999,
        description: 'All-inclusive backstage hospitality lounge with artist meet & greets and open premium bar.',
        totalCapacity: 40,
        availableQuantity: 9,
        perks: ['Backstage lounge access', 'Complimentary premium food & drinks', 'Private artist hospitality deck', 'Collector edition vinyl record']
      }
    ],
    organizer: {
      name: 'Pulse Wave Productions',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      bio: 'Leading sensory music and multimedia festival creators since 2018, hosting over 120,000 attendees globally.',
      verified: true,
      contactEmail: 'contact@pulsewaveevents.com',
      rating: 4.9,
      totalEvents: 34
    },
    schedule: [
      { time: '17:00 - 18:30', title: 'Sunset Ambient Opening Set', speaker: 'DJ Solara', description: 'Warm chillwave and ambient beats as the sun sets over the bay.' },
      { time: '18:30 - 20:30', title: 'Deep Tech & Visual Symphony', speaker: 'KINETIK Duo', description: 'Synchronized laser projection mapping paired with deep melodic techno.' },
      { time: '20:30 - 22:30', title: 'Mainstage Headliner: Cyber Dreams', speaker: 'Astral Echoes', description: 'The flagship live modular synth and bass performance.' },
      { time: '22:30 - 02:00', title: 'After-Hours Neon Rave', speaker: 'Guest Collective', description: 'Underground club rhythms continuing till late.' }
    ],
    featured: true,
    trending: true,
    tags: ['Music', 'Electronic', 'Festival', 'Nightlife', 'DJ', 'Outdoor'],
    faq: [
      { question: 'Is there an age limit for this festival?', answer: 'This event is 18+ for General Admission and 21+ for VIP areas with alcohol service. Valid ID required at gate.' },
      { question: 'What is the refund policy?', answer: 'Refunds are available up to 48 hours prior to the festival start time directly through your booking dashboard.' },
      { question: 'Is parking available on site?', answer: 'Yes, designated parking permits are available on-site, and we recommend using public transit or rideshare drop-off zones.' }
    ],
    createdAt: '2026-08-01T10:00:00Z'
  },
  {
    id: 'evt-2',
    title: 'Global AI & Spatial Computing Developer Summit 2026',
    slug: 'global-ai-spatial-computing-summit-2026',
    category: 'Tech & AI',
    shortDescription: 'The premier annual gathering of AI engineers, researchers, and spatial interface designers exploring multimodal intelligence and Web3.',
    description: 'Join over 2,500 software engineers, researchers, and technology leaders for 3 jam-packed days of technical keynotes, hands-on architectural workshops, live generative coding showcases, and networking sessions with pioneers from Google, Apple, DeepMind, and top AI labs.',
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1600&q=80',
    date: '2026-09-24',
    time: '09:00',
    endDate: '2026-09-26',
    endTime: '18:00',
    price: 2999,
    location: {
      venueName: 'World Trade Convention Centre, Grand Hall',
      address: '747 Tech Corridor Avenue',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560066',
      isVirtual: false,
      coordinates: { lat: 12.9716, lng: 77.5946 }
    },
    ticketTiers: [
      {
        id: 'tier-2a',
        name: 'Standard Developer Pass',
        price: 2999,
        description: 'Full 3-day access to all keynote stages, breakout sessions, expo hall, and coffee lounges.',
        totalCapacity: 1200,
        availableQuantity: 184,
        perks: ['3-day stage access', 'Expo hall entry', 'Session video recordings library', 'Daily lunch & refreshments']
      },
      {
        id: 'tier-2b',
        name: 'All-Access + Hands-On Workshops',
        price: 5999,
        description: 'Includes dedicated reserved seating at all keynotes plus 4 deep-dive interactive coding workshops with instructor code reviews.',
        totalCapacity: 400,
        availableQuantity: 52,
        perks: ['Includes everything in Developer Pass', '4 Hands-on code lab seats', '1-on-1 Speaker Q&A sessions', 'Exclusive Summit Jacket & Swag Bag']
      },
      {
        id: 'tier-2c',
        name: 'Virtual Global Pass',
        price: 0,
        description: 'Free live streaming of mainstage keynotes and interactive chat access.',
        totalCapacity: 5000,
        availableQuantity: 2180,
        perks: ['Live 4K Keynote Stream', 'Digital community channel access', 'Digital certificate of attendance']
      }
    ],
    organizer: {
      name: 'NextGen Tech Foundation',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      bio: 'Non-profit tech collective empowering 150,000+ developers through conferences, open-source grants, and research initiatives.',
      verified: true,
      contactEmail: 'summit@nextgentech.io',
      rating: 4.95,
      totalEvents: 42
    },
    schedule: [
      { time: '09:00 - 10:30', title: 'Opening Keynote: The Dawn of Multi-Modal Agents', speaker: 'Dr. Elena Vance (Lead AI Scientist)', description: 'Examining next-generation reasoning paradigms and spatial intelligence.' },
      { time: '11:00 - 12:30', title: 'Building Realtime Voice & Vision Web Apps', speaker: 'Marcus Brody', description: 'Architecting ultra-low latency WebSockets with WebRTC and Gemini Live.' },
      { time: '13:30 - 15:00', title: 'Workshop: Spatial UI Systems with React 19', speaker: 'Aria Chen', description: 'Designing gesture-driven and floating glass interfaces for the modern web.' },
      { time: '15:30 - 17:30', title: 'Future of Developer Tooling Panel & Startup Demo Day', speaker: 'Venture & Founder Panel', description: '10 selected AI startups showcase breakthroughs live on stage.' }
    ],
    featured: true,
    trending: true,
    tags: ['Tech', 'AI', 'Developers', 'Web3', 'React', 'Keynote', 'Coding'],
    faq: [
      { question: 'Will workshop code and slides be made available?', answer: 'Yes, all registered attendees receive instant access to GitHub repositories and recorded high-definition streams.' },
      { question: 'Are there student discount tickets?', answer: 'Use promo code STUDENT20 at checkout for a 20% discount on all tiers with a valid educational email.' }
    ],
    createdAt: '2026-08-05T12:00:00Z'
  },
  {
    id: 'evt-3',
    title: 'Mastering UI/UX & Spatial Design Masterclass',
    slug: 'ui-ux-spatial-design-masterclass-2026',
    category: 'Workshops',
    shortDescription: 'An intensive hands-on creative workshop focusing on Apple Human Interface Guidelines, Google Material 3, and micro-interactions.',
    description: 'Refine your design craft with masterclasses led by principal designers from world-class product studios. Master typography balance, optical padding mathematics, physics-based motion choreography, and high-conversion design systems in Figma and code.',
    image: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1600&q=80',
    date: '2026-09-18',
    time: '10:00',
    endDate: '2026-09-18',
    endTime: '17:00',
    price: 999,
    location: {
      venueName: 'Chroma Design Studio Lab',
      address: '450 Innovation Hub, 5th Floor',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400001',
      isVirtual: false,
      coordinates: { lat: 19.0760, lng: 72.8777 }
    },
    ticketTiers: [
      {
        id: 'tier-3a',
        name: 'In-Studio Seat (Limited)',
        price: 999,
        description: 'In-person workstation with 1-on-1 portfolio review and design system starter kit.',
        totalCapacity: 40,
        availableQuantity: 6,
        perks: ['In-person desk space', '1-on-1 Portfolio review', 'Figma Pro UI Kit bundle (₹3,000 value)', 'Catered gourmet lunch']
      },
      {
        id: 'tier-3b',
        name: 'Live Interactive Stream Pass',
        price: 499,
        description: 'Join live via high-definition interactive stream with live Q&A chat and exercise review.',
        totalCapacity: 300,
        availableQuantity: 140,
        perks: ['HD Live Stream access', 'Interactive exercise files', 'Access to workshop Figma community files']
      }
    ],
    organizer: {
      name: 'DesignCraft Studio',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80',
      bio: 'Award-winning design agency specializing in product systems and tactile design software.',
      verified: true,
      contactEmail: 'hello@designcraft.org',
      rating: 4.88,
      totalEvents: 19
    },
    schedule: [
      { time: '10:00 - 11:30', title: 'Optical Typography & Mathematical Scales', speaker: 'Leo Vance', description: 'Deconstructing proportional line heights and contrast pairings.' },
      { time: '11:45 - 13:00', title: 'Apple & Material Design System Fundamentals', speaker: 'Maya Lin', description: 'Color harmony, elevation models, and dark mode dynamics.' },
      { time: '14:00 - 15:30', title: 'Micro-Interactions & Spring Physics', speaker: 'Devon Ward', description: 'Choreographing gestures, tactile feedback, and seamless transitions.' },
      { time: '15:45 - 17:00', title: 'Live Portfolio Critiques & Open Clinic', speaker: 'Panel', description: 'Constructive teardowns and career growth discussions.' }
    ],
    featured: false,
    trending: true,
    tags: ['Design', 'UI/UX', 'Figma', 'Workshop', 'Creative', 'Portfolio'],
    faq: [
      { question: 'Do I need prior experience?', answer: 'Familiarity with Figma and basic design principles is recommended for the best experience.' }
    ],
    createdAt: '2026-08-10T09:00:00Z'
  },
  {
    id: 'evt-4',
    title: 'Future of Clean Energy & Climate Tech Seminar',
    slug: 'clean-energy-climate-tech-seminar-2026',
    category: 'Seminars',
    shortDescription: 'A high-impact executive seminar discussing next-gen fusion, smart power grids, and decentralized sustainability initiatives.',
    description: 'An executive dialogue convening venture capitalists, academic researchers, and clean energy founders. Discover breakthroughs in grid-scale battery storage, direct air carbon capture, and policy incentives shaping the 2030 climate tech roadmap.',
    image: 'https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1200&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1466611653911-95081537e5b7?auto=format&fit=crop&w=1600&q=80',
    date: '2026-09-30',
    time: '13:00',
    endDate: '2026-09-30',
    endTime: '18:30',
    price: 0,
    location: {
      venueName: 'GreenTech Innovation Center Auditorium',
      address: '200 Science & Technology Boulevard',
      city: 'New Delhi',
      state: 'Delhi',
      postalCode: '110001',
      isVirtual: false,
      coordinates: { lat: 28.6139, lng: 77.2090 }
    },
    ticketTiers: [
      {
        id: 'tier-4a',
        name: 'Complimentary Public Pass',
        price: 0,
        description: 'Free registration sponsored by the Clean Earth Alliance.',
        totalCapacity: 250,
        availableQuantity: 38,
        perks: ['Auditorium seating', 'Networking reception', 'Digital Climate Tech 2026 Whitepaper']
      },
      {
        id: 'tier-4b',
        name: 'Executive Networking & Investor Dinner Pass',
        price: 1999,
        description: 'Access to private roundtable sessions and private dinner with keynote speakers.',
        totalCapacity: 60,
        availableQuantity: 14,
        perks: ['Front-row reserved seating', 'Private investor roundtable', '3-course seated dinner & networking mixer']
      }
    ],
    organizer: {
      name: 'Clean Future Alliance',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
      bio: 'Coalition of university researchers and clean tech accelerators funding sustainable technologies.',
      verified: true,
      contactEmail: 'info@cleanfuturealliance.org',
      rating: 4.92,
      totalEvents: 27
    },
    schedule: [
      { time: '13:00 - 14:00', title: 'State of Global Grid Modernization', speaker: 'Prof. Julian Croft', description: 'Analyzing battery density milestones and smart grid deployment.' },
      { time: '14:15 - 15:30', title: 'Venture Capital in Climate Tech: 2026 Trends', speaker: 'Sarah Thorne & VC Panel', description: 'Where early-stage climate capital is flowing.' },
      { time: '16:00 - 17:30', title: 'Decarbonizing Heavy Industry & Aviation', speaker: 'Hydrogen Innovation Panel', description: 'Emerging synthetic fuels and carbon removal economics.' },
      { time: '17:30 - 18:30', title: 'Closing Reception & Networking Mixer', speaker: 'All Attendees', description: 'Light refreshments and founder-investor speed networking.' }
    ],
    featured: false,
    trending: false,
    tags: ['Seminar', 'ClimateTech', 'Energy', 'Sustainability', 'Green', 'Free'],
    faq: [
      { question: 'Is the event open to students?', answer: 'Yes! The Complimentary Public Pass is 100% free and open to students, researchers, and professionals.' }
    ],
    createdAt: '2026-08-12T14:00:00Z'
  },
  {
    id: 'evt-5',
    title: 'Symphony Under the Stars: Classical Masterpieces',
    slug: 'symphony-under-the-stars-2026',
    category: 'Arts & Theater',
    shortDescription: 'An enchanting open-air twilight performance by the Metropolitan Philharmonic Orchestra under a canopy of stars.',
    description: 'Experience timeless symphonic masterpieces by Beethoven, Vivaldi, Tchaikovsky, and modern cinematic orchestral scores by Hans Zimmer and Ennio Morricone. Bring your picnic blanket or reserve premium front-lawn cabaret seating for an unforgettable cultural evening.',
    image: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=1200&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1600&q=80',
    date: '2026-10-04',
    time: '19:30',
    endDate: '2026-10-04',
    endTime: '22:00',
    price: 799,
    location: {
      venueName: 'Open Air Amphitheatre & Botanical Garden',
      address: '50 Heritage Garden Drive',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560004',
      isVirtual: false,
      coordinates: { lat: 12.9716, lng: 77.5946 }
    },
    ticketTiers: [
      {
        id: 'tier-5a',
        name: 'Lawn Picnic Blanket Spot',
        price: 799,
        description: 'General admission lawn seating. Bring your own blanket and picnic basket.',
        totalCapacity: 600,
        availableQuantity: 112,
        perks: ['Open lawn seating', 'Bring your own picnic permitted', 'Digital concert program book']
      },
      {
        id: 'tier-5b',
        name: 'Reserved Cabaret Table for Two',
        price: 2499,
        description: 'Dedicated candlelit table in prime viewing zone with artisanal cheese board and sparkling wine.',
        totalCapacity: 80,
        availableQuantity: 18,
        perks: ['Reserved table for 2', 'Artisanal cheese & snack board', 'Bottle of sparkling beverage', 'Private table service']
      }
    ],
    organizer: {
      name: 'Metropolitan Philharmonic Society',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
      bio: 'Enriching communities through accessible world-class acoustic and orchestral concerts for over 40 years.',
      verified: true,
      contactEmail: 'boxoffice@metrophilharmonic.org',
      rating: 4.96,
      totalEvents: 58
    },
    schedule: [
      { time: '19:30 - 20:15', title: 'Act I: Vivaldi’s Four Seasons & Classical Elegance', speaker: 'Orchestra & Solo Violinist', description: 'Featuring Guest Concertmaster Claire Zhang.' },
      { time: '20:15 - 20:35', title: 'Intermission & Stargazing', speaker: 'Concourse Garden', description: 'Refreshment bars open, evening ambient lighting.' },
      { time: '20:35 - 22:00', title: 'Act II: Epic Film Scores (Hans Zimmer, John Williams)', speaker: 'Full Symphony & Brass Section', description: 'Cinematic compositions with synchronized ambient warm lighting.' }
    ],
    featured: true,
    trending: false,
    tags: ['Arts', 'Classical', 'Orchestra', 'Music', 'Outdoor', 'Romantic'],
    faq: [
      { question: 'Can we bring our own food and drinks?', answer: 'Yes! Outside picnic food is welcome on the general lawn. Refreshments are also available for purchase.' }
    ],
    createdAt: '2026-08-14T11:00:00Z'
  },
  {
    id: 'evt-6',
    title: 'Metro Coastline Marathon & Health Expo 2026',
    slug: 'metro-coastline-marathon-2026',
    category: 'Sports & Fitness',
    shortDescription: 'The city’s flagship scenic coastal 42k, 21k half marathon, and 5k charity fun run with 15,000 runners.',
    description: 'Run through breathtaking ocean vistas, cross scenic coastal bridges, and finish amidst cheering crowds at the festival village. Includes official timing chip, moisture-wicking technical jersey, finisher medal, and access to the post-race wellness recovery expo.',
    image: 'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?auto=format&fit=crop&w=1200&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1600&q=80',
    date: '2026-10-18',
    time: '06:30',
    endDate: '2026-10-18',
    endTime: '14:00',
    price: 499,
    location: {
      venueName: 'Marine Drive & Waterfront Promenade',
      address: 'Promenade Arch Plaza',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400020',
      isVirtual: false,
      coordinates: { lat: 18.9432, lng: 72.8230 }
    },
    ticketTiers: [
      {
        id: 'tier-6a',
        name: '5K Coastal Fun Run & Walk',
        price: 499,
        description: 'Scenic 5k for all fitness levels, families, and charity participants.',
        totalCapacity: 1000,
        availableQuantity: 240,
        perks: ['Official 5k Finisher Medal', 'Technical moisture-wicking t-shirt', 'Race bib & chip timing', 'Post-race fruit & hydration pack']
      },
      {
        id: 'tier-6b',
        name: 'Half Marathon (21.1K)',
        price: 999,
        description: 'Certified half marathon course crossing scenic coastal viewpoints.',
        totalCapacity: 2500,
        availableQuantity: 310,
        perks: ['Custom cast finisher medal', 'Premium runner tech hoodie', 'Live GPS tracking for friends/family', 'Expo recovery zone entry']
      },
      {
        id: 'tier-6c',
        name: 'Full Marathon (42.2K) Challenge',
        price: 1499,
        description: 'The premier full distance certified marathon race course.',
        totalCapacity: 1500,
        availableQuantity: 88,
        perks: ['Full Marathon commemorative medal', 'Finisher jacket', 'Personalized race bib', 'Official digital photo pack']
      }
    ],
    organizer: {
      name: 'Coastline Athletics Club',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80',
      bio: 'Promoting healthy living, endurance events, and youth sports community charity programs.',
      verified: true,
      contactEmail: 'racedirector@coastlinemarathon.com',
      rating: 4.91,
      totalEvents: 16
    },
    schedule: [
      { time: '06:00', title: 'Bag Drop & Warm-up Zone Opens', description: 'Hydration stations and dynamic stretching lead by coaches.' },
      { time: '06:30', title: 'Wave 1: Full Marathon Elite & Wave Start', description: 'Start gun at Marine Drive starting arch.' },
      { time: '07:15', title: 'Wave 2: Half Marathon Start', description: 'Rolling start corrals by estimated pace.' },
      { time: '08:30', title: 'Wave 3: 5K Community Fun Run', description: 'All ages and charity walkers kick off.' },
      { time: '10:30 - 14:00', title: 'Finish Festival & Podium Awards', description: 'Live band, recovery massage tents, and food vendors.' }
    ],
    featured: false,
    trending: true,
    tags: ['Sports', 'Marathon', 'Running', 'Fitness', 'Outdoors', 'Community'],
    faq: [
      { question: 'When do I pick up my race packet?', answer: 'Packet pickup is available at the Health Expo on Friday and Saturday prior to race morning.' }
    ],
    createdAt: '2026-08-15T08:00:00Z'
  },
  {
    id: 'evt-7',
    title: 'Autumn Food & Craft Brewery Festival 2026',
    slug: 'autumn-food-craft-brewery-festival-2026',
    category: 'Festivals',
    shortDescription: 'Taste over 80 independent regional craft breweries, local gourmet food trucks, artisan cider makers, and live indie folk music.',
    description: 'Celebrate autumn with farm-to-table culinary creations, rare microbrew tastings, pretzel tossing tournaments, and wood-fired BBQ. Each ticket includes a souvenir tasting glass with unlimited samples from 45 craft breweries.',
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1600&q=80',
    date: '2026-10-24',
    time: '12:00',
    endDate: '2026-10-24',
    endTime: '20:00',
    price: 899,
    location: {
      venueName: 'Heritage Palace Grounds & Cultural Center',
      address: '2 Palace Road, Gate 4',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560080',
      isVirtual: false,
      coordinates: { lat: 13.0035, lng: 77.5891 }
    },
    ticketTiers: [
      {
        id: 'tier-7a',
        name: 'General Tasting Pass',
        price: 899,
        description: 'Entry at 13:00, unlimited beverage tastings, and souvenir sampling glass.',
        totalCapacity: 800,
        availableQuantity: 145,
        perks: ['Unlimited craft beverage tastings', 'Souvenir acrylic tasting glass', 'Live music stage access']
      },
      {
        id: 'tier-7b',
        name: 'VIP Early Entry & Food Voucher',
        price: 1599,
        description: '1-Hour early entry at 12:00 with rare exclusive small-batch tapping and ₹500 food truck voucher.',
        totalCapacity: 250,
        availableQuantity: 34,
        perks: ['1-Hour early entry', 'Access to rare cellared batches', '₹500 Food truck credit', 'Commemorative glass stein']
      }
    ],
    organizer: {
      name: 'Artisan Brewers Guild',
      avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=200&q=80',
      bio: 'Supporting independent culinary artisans, sustainable agriculture, and micro-breweries.',
      verified: true,
      contactEmail: 'guild@craftbrewfest.com',
      rating: 4.89,
      totalEvents: 22
    },
    schedule: [
      { time: '12:00', title: 'VIP Exclusive Tapping of Rare Cellar Ales', description: 'Limited pours from 12 gold medal craft makers.' },
      { time: '13:00', title: 'General Admission Gates Open', description: 'All food trucks and 45 beverage stations open.' },
      { time: '14:30 - 16:30', title: 'Live Indie Folk Set: The Acoustic Collective', description: 'Acoustic harmonies on the waterfront stage.' },
      { time: '17:00', title: 'Artisan Brewer of the Year Awards', description: 'Crowning the top craft maker of the season.' }
    ],
    featured: true,
    trending: false,
    tags: ['Festivals', 'Food', 'Beer', 'Craft', 'Music', 'Weekend'],
    faq: [
      { question: 'Is designated driver ticket available?', answer: 'Yes, designated driver tickets are available for ₹300 at the door including complimentary mocktails and craft sodas.' }
    ],
    createdAt: '2026-08-16T15:00:00Z'
  },
  {
    id: 'evt-8',
    title: 'Building Intelligent Microservices with Node.js & Docker',
    slug: 'nodejs-microservices-docker-workshop-2026',
    category: 'Workshops',
    shortDescription: 'Hands-on interactive virtual workshop mastering containerization, event queues, and resilient API architecture.',
    description: 'Learn modern backend architecture from senior staff infrastructure engineers. Deploy distributed event-driven microservices using Node.js, Redis, Docker, and Kubernetes with live hands-on labs.',
    image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1600&q=80',
    date: '2026-10-10',
    time: '11:00',
    endDate: '2026-10-10',
    endTime: '16:00',
    price: 699,
    location: {
      venueName: 'Online Interactive Lab & Cloud Sandbox',
      address: 'Virtual Live Stream & Discord Lab',
      city: 'Online',
      state: 'Global',
      isVirtual: true,
      virtualLink: 'https://eventsphere.live/room/microservices-2026'
    },
    ticketTiers: [
      {
        id: 'tier-8a',
        name: 'Standard Virtual Lab Seat',
        price: 699,
        description: 'Interactive live sandbox, GitHub repos, and instructor Q&A channel.',
        totalCapacity: 500,
        availableQuantity: 182,
        perks: ['Pre-configured cloud VM sandbox', 'Full session HD recording', 'Discord private developer channel', 'Certificate of Completion']
      },
      {
        id: 'tier-8b',
        name: 'Student & Academic Pass',
        price: 349,
        description: 'Discounted access for students with educational ID verification.',
        totalCapacity: 200,
        availableQuantity: 95,
        perks: ['Pre-configured cloud VM sandbox', 'Full session HD recording', 'Certificate of Completion']
      }
    ],
    organizer: {
      name: 'NextGen Tech Foundation',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      bio: 'Non-profit tech collective empowering 150,000+ developers through conferences, open-source grants, and research initiatives.',
      verified: true,
      contactEmail: 'summit@nextgentech.io',
      rating: 4.95,
      totalEvents: 42
    },
    schedule: [
      { time: '11:00 - 12:30', title: 'Modular Architecture & Domain-Driven Design in Node', speaker: 'Alex Rivers', description: 'Structuring scalable services and clean interfaces.' },
      { time: '12:45 - 14:15', title: 'Multi-stage Docker Builds & Container Security', speaker: 'Sarah Lin', description: 'Shrinking images from 1.2GB to 45MB with unprivileged runtime users.' },
      { time: '14:30 - 16:00', title: 'Event-Driven Async Messaging & Circuit Breakers', speaker: 'Alex & Sarah', description: 'Handling failovers, idempotency, and distributed tracing.' }
    ],
    featured: false,
    trending: false,
    tags: ['Tech & AI', 'Node.js', 'Docker', 'Backend', 'Virtual', 'Workshop'],
    faq: [
      { question: 'What prerequisites do I need?', answer: 'Basic knowledge of JavaScript / TypeScript and general familiarity with command-line tools.' }
    ],
    createdAt: '2026-08-18T10:00:00Z'
  }
];

export const initialBookingsData: Booking[] = [
  {
    id: 'bk-1001',
    bookingReference: 'EVT-98214',
    eventId: 'evt-2',
    eventTitle: 'Global AI & Spatial Computing Developer Summit 2026',
    eventDate: '2026-09-24',
    eventTime: '09:00',
    eventVenue: 'World Trade Convention Centre, Grand Hall',
    eventCity: 'Bengaluru, Karnataka',
    eventImage: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80',
    attendee: {
      fullName: 'Abhishek Kumar',
      email: 'abhishekk07920@gmail.com',
      phone: '+91 98765 43210',
      notes: 'Prefer front-row seating for keynote sessions.'
    },
    ticketTierId: 'tier-2a',
    ticketTierName: 'Standard Developer Pass',
    quantity: 2,
    unitPrice: 2999,
    discountAmount: 1199.6,
    taxAmount: 383.87,
    totalAmount: 5182.27,
    promoCodeUsed: 'EARLYBIRD',
    status: 'confirmed',
    paymentMethod: 'Google Pay',
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    qrCodeData: JSON.stringify({
      ref: 'EVT-98214',
      event: 'Global AI Summit 2026',
      name: 'Abhishek Kumar',
      tickets: 2,
      tier: 'Standard Developer Pass',
      securityHash: '8fbc31a92e10'
    })
  },
  {
    id: 'bk-1002',
    bookingReference: 'EVT-45190',
    eventId: 'evt-1',
    eventTitle: 'Horizon Neon: Electronic Music & Light Festival',
    eventDate: '2026-09-12',
    eventTime: '17:00',
    eventVenue: 'Bayfront Amphitheater & Art Grounds',
    eventCity: 'Bengaluru, Karnataka',
    eventImage: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=800&q=80',
    attendee: {
      fullName: 'Rhea Sharma',
      email: 'rhea.sharma@example.com',
      phone: '+91 91234 56789'
    },
    ticketTierId: 'tier-1b',
    ticketTierName: 'VIP Neon Experience',
    quantity: 1,
    unitPrice: 3499,
    discountAmount: 0,
    taxAmount: 279.92,
    totalAmount: 3778.92,
    status: 'confirmed',
    paymentMethod: 'Apple Pay',
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    qrCodeData: JSON.stringify({
      ref: 'EVT-45190',
      event: 'Horizon Neon Festival',
      name: 'Rhea Sharma',
      tickets: 1,
      tier: 'VIP Neon Experience',
      securityHash: '1a72d99c43b2'
    })
  }
];

// ==========================================
// Database Store Manager (Mongoose + Resilient Fallback)
// ==========================================

export class MongoDBEventStore {
  private isConnectedToAtlas: boolean = false;
  private memoryEvents: EventItem[] = [...initialEventsData];
  private memoryBookings: Booking[] = [...initialBookingsData];

  public async initConnection(): Promise<void> {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
      console.log('ℹ️ [MongoDB Info] MONGODB_URI not provided. Running in active local memory mode with Atlas schema compatibility.');
      return;
    }

    try {
      console.log('🔄 [MongoDB] Connecting to MongoDB Atlas cluster0 (Project: Keynote Events)...');
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
      });

      this.isConnectedToAtlas = true;
      console.log('✅ [MongoDB Atlas Connected] Successfully connected to Cluster: cluster0 | Project: Keynote Events | Database:', mongoose.connection.name);

      // Seed collections if empty
      const existingEventsCount = await EventModel.countDocuments();
      if (existingEventsCount === 0) {
        console.log('🌱 [MongoDB Atlas] Seeding initial events collection...');
        await EventModel.insertMany(initialEventsData as any[]);
        console.log(`✅ [MongoDB Atlas] Inserted ${initialEventsData.length} events.`);
      }

      const existingBookingsCount = await BookingModel.countDocuments();
      if (existingBookingsCount === 0) {
        console.log('🌱 [MongoDB Atlas] Seeding initial bookings collection...');
        await BookingModel.insertMany(initialBookingsData as any[]);
        console.log(`✅ [MongoDB Atlas] Inserted ${initialBookingsData.length} bookings.`);
      }
    } catch (err: any) {
      console.warn('⚠️ [MongoDB Atlas Notice] Could not connect to Atlas URI:', err.message);
      console.log('⚡ [MongoDB Resilient Fallback] Using high-performance memory store with full persistence simulation.');
      this.isConnectedToAtlas = false;
    }
  }

  public getStatus() {
    return {
      connected: this.isConnectedToAtlas,
      database: this.isConnectedToAtlas ? 'MongoDB Atlas (Cluster0)' : 'MongoDB In-Memory Active Fallback',
      cluster: 'cluster0',
      project: 'Keynote Events',
      databaseName: mongoose.connection?.name || 'keynote_events',
      eventCount: this.isConnectedToAtlas ? 0 : this.memoryEvents.length,
      bookingCount: this.isConnectedToAtlas ? 0 : this.memoryBookings.length,
      status: this.isConnectedToAtlas ? 'online' : 'ready_for_credentials'
    };
  }

  // Events API
  public async getEvents(filters?: {
    category?: string;
    query?: string;
    dateRange?: string;
    priceRange?: string;
    eventType?: string;
    sortBy?: string;
  }): Promise<EventItem[]> {
    if (this.isConnectedToAtlas) {
      const queryObj: any = {};

      if (filters?.category && filters.category !== 'All') {
        queryObj.category = new RegExp(`^${filters.category}$`, 'i');
      }

      if (filters?.query && filters.query.trim()) {
        const q = filters.query.trim();
        queryObj.$or = [
          { title: { $regex: q, $options: 'i' } },
          { shortDescription: { $regex: q, $options: 'i' } },
          { description: { $regex: q, $options: 'i' } },
          { 'location.city': { $regex: q, $options: 'i' } },
          { 'location.venueName': { $regex: q, $options: 'i' } },
          { tags: { $in: [new RegExp(q, 'i')] } },
          { 'organizer.name': { $regex: q, $options: 'i' } }
        ];
      }

      if (filters?.eventType && filters.eventType !== 'all') {
        if (filters.eventType === 'virtual') {
          queryObj['location.isVirtual'] = true;
        } else if (filters.eventType === 'in_person') {
          queryObj['location.isVirtual'] = false;
        }
      }

      if (filters?.priceRange && filters.priceRange !== 'all') {
        if (filters.priceRange === 'free') {
          queryObj.price = 0;
        } else if (filters.priceRange === 'paid') {
          queryObj.price = { $gt: 0 };
        } else if (filters.priceRange === 'under50') {
          // In INR context: under ₹999
          queryObj.price = { $lte: 999 };
        }
      }

      let query = EventModel.find(queryObj);

      if (filters?.sortBy) {
        if (filters.sortBy === 'price_asc') query = query.sort({ price: 1 });
        else if (filters.sortBy === 'price_desc') query = query.sort({ price: -1 });
        else if (filters.sortBy === 'date_asc') query = query.sort({ date: 1 });
        else if (filters.sortBy === 'date_desc') query = query.sort({ date: -1 });
        else if (filters.sortBy === 'popularity') query = query.sort({ featured: -1, trending: -1 });
      }

      const docs = await query.exec();
      return docs.map(d => d.toJSON() as EventItem);
    }

    // In-memory fallback
    let list = [...this.memoryEvents];

    if (filters?.category && filters.category !== 'All') {
      list = list.filter(e => e.category.toLowerCase() === filters.category!.toLowerCase());
    }

    if (filters?.query && filters.query.trim()) {
      const q = filters.query.toLowerCase().trim();
      list = list.filter(e =>
        e.title.toLowerCase().includes(q) ||
        e.shortDescription.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.location.city.toLowerCase().includes(q) ||
        e.location.venueName.toLowerCase().includes(q) ||
        e.tags.some(t => t.toLowerCase().includes(q)) ||
        e.organizer.name.toLowerCase().includes(q)
      );
    }

    if (filters?.eventType && filters.eventType !== 'all') {
      if (filters.eventType === 'virtual') {
        list = list.filter(e => e.location.isVirtual);
      } else if (filters.eventType === 'in_person') {
        list = list.filter(e => !e.location.isVirtual);
      }
    }

    if (filters?.priceRange && filters.priceRange !== 'all') {
      if (filters.priceRange === 'free') {
        list = list.filter(e => e.price === 0 || e.ticketTiers.some(t => t.price === 0));
      } else if (filters.priceRange === 'paid') {
        list = list.filter(e => e.price > 0);
      } else if (filters.priceRange === 'under50') {
        list = list.filter(e => e.price <= 999);
      }
    }

    if (filters?.sortBy) {
      if (filters.sortBy === 'price_asc') {
        list.sort((a, b) => a.price - b.price);
      } else if (filters.sortBy === 'price_desc') {
        list.sort((a, b) => b.price - a.price);
      } else if (filters.sortBy === 'date_asc') {
        list.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      } else if (filters.sortBy === 'date_desc') {
        list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      } else if (filters.sortBy === 'popularity') {
        list.sort((a, b) => (b.featured ? 1 : 0) + (b.trending ? 1 : 0) - ((a.featured ? 1 : 0) + (a.trending ? 1 : 0)));
      }
    }

    return list;
  }

  public async getEventById(id: string): Promise<EventItem | null> {
    if (this.isConnectedToAtlas) {
      const doc = await EventModel.findOne({ $or: [{ id }, { slug: id }] });
      return doc ? (doc.toJSON() as EventItem) : null;
    }
    return this.memoryEvents.find(e => e.id === id || e.slug === id) || null;
  }

  public async createEvent(eventData: Omit<EventItem, 'id' | 'createdAt'>): Promise<EventItem> {
    const id = 'evt-' + Date.now();
    const createdAt = new Date().toISOString();
    const newEvent: EventItem = { ...eventData, id, createdAt };

    if (this.isConnectedToAtlas) {
      const doc = await EventModel.create(newEvent);
      return doc.toJSON() as EventItem;
    }

    this.memoryEvents.unshift(newEvent);
    return newEvent;
  }

  public async updateEvent(id: string, updateData: Partial<EventItem>): Promise<EventItem | null> {
    if (this.isConnectedToAtlas) {
      const doc = await EventModel.findOneAndUpdate({ id }, { $set: updateData }, { new: true });
      return doc ? (doc.toJSON() as EventItem) : null;
    }

    const idx = this.memoryEvents.findIndex(e => e.id === id);
    if (idx === -1) return null;
    this.memoryEvents[idx] = { ...this.memoryEvents[idx], ...updateData };
    return this.memoryEvents[idx];
  }

  public async deleteEvent(id: string): Promise<boolean> {
    if (this.isConnectedToAtlas) {
      const res = await EventModel.deleteOne({ id });
      return res.deletedCount > 0;
    }

    const prevLen = this.memoryEvents.length;
    this.memoryEvents = this.memoryEvents.filter(e => e.id !== id);
    return this.memoryEvents.length < prevLen;
  }

  // Bookings API
  public async getBookings(emailFilter?: string): Promise<Booking[]> {
    if (this.isConnectedToAtlas) {
      const queryObj = emailFilter ? { 'attendee.email': new RegExp(`^${emailFilter}$`, 'i') } : {};
      const docs = await BookingModel.find(queryObj).sort({ createdAt: -1 });
      return docs.map(d => d.toJSON() as Booking);
    }

    if (emailFilter) {
      return this.memoryBookings.filter(b => b.attendee.email.toLowerCase() === emailFilter.toLowerCase());
    }
    return [...this.memoryBookings].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public async getBookingById(id: string): Promise<Booking | null> {
    if (this.isConnectedToAtlas) {
      const doc = await BookingModel.findOne({ $or: [{ id }, { bookingReference: id }] });
      return doc ? (doc.toJSON() as Booking) : null;
    }
    return this.memoryBookings.find(b => b.id === id || b.bookingReference === id) || null;
  }

  public async createBooking(bookingData: {
    eventId: string;
    ticketTierId: string;
    quantity: number;
    attendee: { fullName: string; email: string; phone: string; notes?: string };
    promoCode?: string;
    paymentMethod: 'Apple Pay' | 'Google Pay' | 'Credit Card' | 'Free Pass';
  }): Promise<{ booking: Booking; event: EventItem }> {
    const event = await this.getEventById(bookingData.eventId);
    if (!event) throw new Error('Event not found');

    const tier = event.ticketTiers.find(t => t.id === bookingData.ticketTierId);
    if (!tier) throw new Error('Selected ticket tier not found');

    if (tier.availableQuantity < bookingData.quantity) {
      throw new Error(`Only ${tier.availableQuantity} tickets remaining in this tier`);
    }

    // Decrement tier inventory
    tier.availableQuantity -= bookingData.quantity;
    await this.updateEvent(event.id, { ticketTiers: event.ticketTiers });

    // Calculate totals in INR
    const unitPrice = tier.price;
    const subtotal = unitPrice * bookingData.quantity;
    let discount = 0;

    if (bookingData.promoCode) {
      const code = bookingData.promoCode.toUpperCase().trim();
      if (code === 'EARLYBIRD' || code === 'STUDENT20') {
        discount = subtotal * 0.2; // 20% off
      } else if (code === 'GOOGLEDEV' || code === 'APPLEVIP') {
        discount = Math.min(500, subtotal * 0.25); // up to ₹500 off
      }
    }

    const taxableAmount = Math.max(0, subtotal - discount);
    const taxAmount = taxableAmount > 0 ? Number((taxableAmount * 0.08).toFixed(2)) : 0;
    const totalAmount = Number((taxableAmount + taxAmount).toFixed(2));

    const refNumber = 'EVT-' + Math.floor(10000 + Math.random() * 90000);
    const bookingId = 'bk-' + Date.now();

    const qrDataPayload = JSON.stringify({
      ref: refNumber,
      eventId: event.id,
      eventTitle: event.title,
      attendeeName: bookingData.attendee.fullName,
      attendeeEmail: bookingData.attendee.email,
      ticketTier: tier.name,
      quantity: bookingData.quantity,
      totalAmount,
      currency: 'INR',
      timestamp: new Date().toISOString()
    });

    const newBooking: Booking = {
      id: bookingId,
      bookingReference: refNumber,
      eventId: event.id,
      eventTitle: event.title,
      eventDate: event.date,
      eventTime: event.time,
      eventVenue: event.location.venueName,
      eventCity: `${event.location.city}, ${event.location.state}`,
      eventImage: event.image,
      attendee: bookingData.attendee,
      ticketTierId: tier.id,
      ticketTierName: tier.name,
      quantity: bookingData.quantity,
      unitPrice,
      discountAmount: Number(discount.toFixed(2)),
      taxAmount,
      totalAmount,
      promoCodeUsed: bookingData.promoCode?.toUpperCase(),
      status: 'confirmed',
      paymentMethod: bookingData.paymentMethod,
      createdAt: new Date().toISOString(),
      qrCodeData: qrDataPayload
    };

    if (this.isConnectedToAtlas) {
      const doc = await BookingModel.create(newBooking);
      return { booking: doc.toJSON() as Booking, event };
    }

    this.memoryBookings.unshift(newBooking);
    return { booking: newBooking, event };
  }

  public async cancelBooking(id: string): Promise<boolean> {
    const booking = await this.getBookingById(id);
    if (!booking) return false;

    if (booking.status === 'cancelled') return true;

    if (this.isConnectedToAtlas) {
      await BookingModel.updateOne({ id: booking.id }, { $set: { status: 'cancelled' } });
    } else {
      booking.status = 'cancelled';
    }

    // Restore ticket inventory
    const event = await this.getEventById(booking.eventId);
    if (event) {
      const tier = event.ticketTiers.find(t => t.id === booking.ticketTierId);
      if (tier) {
        tier.availableQuantity += booking.quantity;
        await this.updateEvent(event.id, { ticketTiers: event.ticketTiers });
      }
    }
    return true;
  }

  public async getCategories(): Promise<CategoryInfo[]> {
    const categoryConfig = [
      { id: 'cat-1', name: 'Concerts' as const, icon: 'Music', color: '#EC4899', bgGradient: 'from-pink-500/10 to-rose-500/10', description: 'Live gigs, acoustic sessions, electronic festivals & tours' },
      { id: 'cat-2', name: 'Tech & AI' as const, icon: 'Cpu', color: '#3B82F6', bgGradient: 'from-blue-500/10 to-indigo-500/10', description: 'Developer summits, AI keynotes, Web3, & tech expos' },
      { id: 'cat-3', name: 'Workshops' as const, icon: 'Laptop', color: '#10B981', bgGradient: 'from-emerald-500/10 to-teal-500/10', description: 'Hands-on design, coding, photography & creative bootcamps' },
      { id: 'cat-4', name: 'Seminars' as const, icon: 'BookOpen', color: '#8B5CF6', bgGradient: 'from-violet-500/10 to-purple-500/10', description: 'Industry leadership forums, sustainability & research panels' },
      { id: 'cat-5', name: 'Festivals' as const, icon: 'Sparkles', color: '#F59E0B', bgGradient: 'from-amber-500/10 to-orange-500/10', description: 'Food fairs, cultural celebrations & craft beer carnivals' },
      { id: 'cat-6', name: 'Arts & Theater' as const, icon: 'Palette', color: '#6366F1', bgGradient: 'from-indigo-500/10 to-pink-500/10', description: 'Symphonies, Broadway shows, gallery openings & comedy' },
      { id: 'cat-7', name: 'Sports & Fitness' as const, icon: 'Activity', color: '#06B6D4', bgGradient: 'from-cyan-500/10 to-blue-500/10', description: 'City marathons, yoga retreats, cycling tours & sports' }
    ];

    const allEvents = await this.getEvents();
    return categoryConfig.map(cat => ({
      ...cat,
      count: allEvents.filter(e => e.category === cat.name).length
    }));
  }

  public async getDashboardStats(): Promise<DashboardStats> {
    const allBookings = await this.getBookings();
    const allEvents = await this.getEvents();

    const confirmedBookings = allBookings.filter(b => b.status === 'confirmed');
    const totalRevenue = confirmedBookings.reduce((sum, b) => sum + b.totalAmount, 0);
    const totalAttendees = confirmedBookings.reduce((sum, b) => sum + b.quantity, 0);

    const categories = await this.getCategories();
    const categoryBreakdown = categories.map(c => {
      const catBookings = confirmedBookings.filter(b => {
        const evt = allEvents.find(e => e.id === b.eventId);
        return evt && evt.category === c.name;
      });
      return {
        category: c.name,
        count: c.count,
        revenue: catBookings.reduce((sum, b) => sum + b.totalAmount, 0)
      };
    });

    const tierMap: Record<string, number> = {};
    confirmedBookings.forEach(b => {
      tierMap[b.ticketTierName] = (tierMap[b.ticketTierName] || 0) + b.quantity;
    });

    const ticketSalesByTier = Object.entries(tierMap).map(([tier, count]) => ({ tier, count }));

    return {
      totalRevenue: Number(totalRevenue.toFixed(2)),
      totalBookings: confirmedBookings.length,
      totalEvents: allEvents.length,
      totalAttendees,
      activeEventsCount: allEvents.length,
      recentBookings: allBookings.slice(0, 8),
      categoryBreakdown,
      ticketSalesByTier
    };
  }
}

export const dbStore = new MongoDBEventStore();
