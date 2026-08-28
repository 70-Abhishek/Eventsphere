/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CategoryChips } from './components/CategoryChips';
import { EventCard } from './components/EventCard';
import { EventFilterBar } from './components/EventFilterBar';
import { EventDetailModal } from './components/EventDetailModal';
import { BookingModal } from './components/BookingModal';
import { MyBookingsView } from './components/MyBookingsView';
import { AdminDashboard } from './components/AdminDashboard';
import { SearchModal } from './components/SearchModal';
import { AIAssistantDrawer } from './components/AIAssistantDrawer';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';
import { 
  EventItem, 
  CategoryInfo, 
  Booking, 
  FilterState, 
  UserProfile, 
  EventCategory,
  TicketTier
} from './types';
import { api } from './lib/api';
import { 
  Sparkles, 
  ArrowRight, 
  TrendingUp, 
  Calendar, 
  ShieldCheck, 
  CreditCard, 
  Ticket as TicketIcon,
  RefreshCw
} from 'lucide-react';

export default function App() {
  // App Navigation & UI State
  const [currentView, setCurrentView] = useState<'home' | 'explore' | 'my-bookings' | 'admin'>('home');
  const [darkMode, setDarkMode] = useState(false);
  
  // Data State
  const [events, setEvents] = useState<EventItem[]>([]);
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Active Modals & Selected Objects
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [bookingModalState, setBookingModalState] = useState<{
    isOpen: boolean;
    event: EventItem | null;
    initialTier: TicketTier | null;
  }>({
    isOpen: false,
    event: null,
    initialTier: null,
  });

  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Filter State
  const [filters, setFilters] = useState<FilterState>({
    query: '',
    category: 'All',
    dateRange: 'all',
    priceRange: 'all',
    eventType: 'all',
    sortBy: 'date_asc',
  });

  // Current User Profile
  const [user, setUser] = useState<UserProfile>({
    id: 'usr-1',
    name: 'Abhishek Kumar',
    email: 'abhishekk07920@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    role: 'attendee',
  });

  // Dark Mode Class synchronization
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Initial Data Fetch
  const loadData = async () => {
    setIsLoading(true);
    try {
      const [eventsData, categoriesData, bookingsData] = await Promise.all([
        api.getEvents(),
        api.getCategories(),
        api.getBookings(user.email),
      ]);
      setEvents(eventsData);
      setCategories(categoriesData);
      setBookings(bookingsData);
    } catch (err) {
      console.error('Failed to load initial event platform data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user.email]);

  // Refetch events with current active filters when viewing Explore
  useEffect(() => {
    const fetchFiltered = async () => {
      try {
        const result = await api.getEvents({
          category: filters.category,
          query: filters.query,
          dateRange: filters.dateRange,
          priceRange: filters.priceRange,
          eventType: filters.eventType,
          sortBy: filters.sortBy,
        });
        setEvents(result);
      } catch (err) {
        console.error('Filter fetch error:', err);
      }
    };

    fetchFiltered();
  }, [filters]);

  // Handlers
  const handleSelectCategory = (category: EventCategory | 'All') => {
    setFilters((prev) => ({ ...prev, category }));
    setCurrentView('explore');
  };

  const handleHeroSearch = (query: string, category: EventCategory | 'All') => {
    setFilters((prev) => ({ ...prev, query, category }));
    setCurrentView('explore');
  };

  const handleOpenBookModal = (event: EventItem, tier?: TicketTier) => {
    setBookingModalState({
      isOpen: true,
      event,
      initialTier: tier || event.ticketTiers[0] || null,
    });
  };

  const handleBookingCompleted = (newBooking: Booking) => {
    setBookings((prev) => [newBooking, ...prev]);
    // Refresh categories & events for updated seat counts
    loadData();
  };

  // Featured and trending events for Home view
  const featuredEvents = events.filter((e) => e.featured);
  const trendingEvents = events.filter((e) => e.trending || e.featured);

  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 transition-colors duration-200">
      
      {/* Top Glass Navigation Bar */}
      <Navbar
        currentView={currentView}
        setCurrentView={setCurrentView}
        onOpenSearch={() => setSearchModalOpen(true)}
        onOpenAuth={() => setAuthModalOpen(true)}
        onOpenAI={() => setAiDrawerOpen(true)}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        user={user}
        bookingCount={bookings.filter(b => b.status === 'confirmed').length}
      />

      {/* Main App Container */}
      <main className="flex-1 w-full">
        
        {/* VIEW 1: HOME PAGE */}
        {currentView === 'home' && (
          <div className="space-y-12 pb-16">
            
            {/* Hero Section */}
            <HeroSection
              onSearchSubmit={handleHeroSearch}
              onExploreAll={() => setCurrentView('explore')}
              onOpenQuickEvent={(id) => {
                const found = events.find((e) => e.id === id);
                if (found) setSelectedEvent(found);
              }}
            />

            {/* Category Chips Carousel Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
                    Explore by Category
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Find events tailored to your interests and passions
                  </p>
                </div>
                <button
                  onClick={() => setCurrentView('explore')}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>View All</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <CategoryChips
                categories={categories}
                selectedCategory={filters.category}
                onSelectCategory={handleSelectCategory}
              />
            </div>

            {/* Featured & Spotlight Events Carousel / Grid */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
                      Featured Spotlights
                    </h2>
                    <p className="text-xs text-zinc-500">
                      Hand-picked premier summits, concerts, and masterclasses
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setFilters((prev) => ({ ...prev, category: 'All' }));
                    setCurrentView('explore');
                  }}
                  className="hidden sm:flex text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline items-center gap-1 cursor-pointer"
                >
                  <span>Explore all {events.length} events</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Featured Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(featuredEvents.length > 0 ? featuredEvents : events.slice(0, 3)).map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    onSelectEvent={(evt) => setSelectedEvent(evt)}
                    onBookNow={(evt) => handleOpenBookModal(evt)}
                  />
                ))}
              </div>
            </div>

            {/* Trending Now Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 pt-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
                      Trending This Month
                    </h2>
                    <p className="text-xs text-zinc-500">
                      High-demand experiences selling out fast
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setFilters((prev) => ({ ...prev, sortBy: 'popularity' }));
                    setCurrentView('explore');
                  }}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>View Most Popular</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {events.slice(0, 4).map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    onSelectEvent={(evt) => setSelectedEvent(evt)}
                    onBookNow={(evt) => handleOpenBookModal(evt)}
                  />
                ))}
              </div>
            </div>

            {/* Apple Bento Grid: Why Choose EventSphere */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
              <div className="p-8 sm:p-12 rounded-3xl bg-zinc-100 dark:bg-zinc-900/80 border border-zinc-200/80 dark:border-zinc-800 space-y-8">
                
                <div className="text-center max-w-2xl mx-auto space-y-2">
                  <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
                    Designed for Seamless Ticketing
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-500">
                    Engineered with modern Google Material 3 and Apple Human Interface principles for instant discovery and frictionless registration.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  
                  <div className="p-5 rounded-2xl bg-white dark:bg-zinc-800/60 border border-zinc-200/60 dark:border-zinc-700/60 space-y-2">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                      <TicketIcon className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white">Instant QR Boarding Passes</h4>
                    <p className="text-xs text-zinc-500">
                      Receive generated high-resolution QR digital passes instantly on confirmation.
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-white dark:bg-zinc-800/60 border border-zinc-200/60 dark:border-zinc-700/60 space-y-2">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white">100% Verified Organizers</h4>
                    <p className="text-xs text-zinc-500">
                      All event hosts are verified with direct support channels and authentic schedules.
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-white dark:bg-zinc-800/60 border border-zinc-200/60 dark:border-zinc-700/60 space-y-2">
                    <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-950/60 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white">Apple Pay & Google Pay</h4>
                    <p className="text-xs text-zinc-500">
                      One-tap checkout with Apple Wallet and Google Wallet digital pass export.
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-white dark:bg-zinc-800/60 border border-zinc-200/60 dark:border-zinc-700/60 space-y-2">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm font-bold text-zinc-900 dark:text-white">Gemini AI Concierge</h4>
                    <p className="text-xs text-zinc-500">
                      Ask questions, get tailored schedule breakdowns, and locate events nearby.
                    </p>
                  </div>

                </div>

              </div>
            </div>

            {/* Organizer Call-to-Action Banner */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
              <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-700 text-white p-8 sm:p-12 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="space-y-2 text-center md:text-left max-w-xl">
                  <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-white/20 text-white backdrop-blur-md uppercase tracking-wider">
                    For Event Hosts & Creators
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">
                    Host your next conference, concert, or workshop on EventSphere.
                  </h3>
                  <p className="text-xs sm:text-sm text-blue-100">
                    Publish tickets in minutes, monitor sales in real-time, and manage admissions with integrated tools.
                  </p>
                </div>

                <button
                  onClick={() => setCurrentView('admin')}
                  className="px-6 py-3 rounded-2xl bg-white text-zinc-900 hover:bg-blue-50 font-bold text-xs sm:text-sm transition-all shadow-lg cursor-pointer shrink-0"
                >
                  Open Organizer Hub ↗
                </button>
              </div>
            </div>

          </div>
        )}

        {/* VIEW 2: EXPLORE & EVENT LISTINGS */}
        {currentView === 'explore' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
            
            {/* Header Title */}
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
                All Upcoming Events
              </h1>
              <p className="text-xs sm:text-sm text-zinc-500 mt-0.5">
                Browse, filter, and reserve passes for upcoming concerts, conferences, and masterclasses.
              </p>
            </div>

            {/* Category Chips */}
            <CategoryChips
              categories={categories}
              selectedCategory={filters.category}
              onSelectCategory={(cat) => setFilters((prev) => ({ ...prev, category: cat }))}
            />

            {/* Filter Bar */}
            <EventFilterBar
              filters={filters}
              onFilterChange={(newFilters) => setFilters((prev) => ({ ...prev, ...newFilters }))}
              onResetFilters={() =>
                setFilters({
                  query: '',
                  category: 'All',
                  dateRange: 'all',
                  priceRange: 'all',
                  eventType: 'all',
                  sortBy: 'date_asc',
                })
              }
              totalResults={events.length}
              viewMode={viewMode}
              setViewMode={setViewMode}
            />

            {/* Event Listings Grid or List */}
            {events.length === 0 ? (
              <div className="py-16 text-center rounded-3xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 space-y-3">
                <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">
                  No events found matching your criteria
                </p>
                <p className="text-xs text-zinc-500">
                  Try adjusting your keywords, price filter, or category selection.
                </p>
                <button
                  onClick={() =>
                    setFilters({
                      query: '',
                      category: 'All',
                      dateRange: 'all',
                      priceRange: 'all',
                      eventType: 'all',
                      sortBy: 'date_asc',
                    })
                  }
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
                >
                  Reset All Filters
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {events.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    onSelectEvent={(evt) => setSelectedEvent(evt)}
                    onBookNow={(evt) => handleOpenBookModal(evt)}
                  />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {events.map((event) => (
                  <div
                    key={event.id}
                    className="p-4 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4 hover:shadow-md transition-all"
                  >
                    <div className="flex items-center gap-4 w-full sm:w-auto">
                      <img
                        src={event.image}
                        alt={event.title}
                        className="w-20 h-20 rounded-2xl object-cover shrink-0"
                      />
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300">
                            {event.category}
                          </span>
                          <span className="text-[11px] text-zinc-400">
                            {event.date}
                          </span>
                        </div>
                        <h3
                          onClick={() => setSelectedEvent(event)}
                          className="text-base font-bold text-zinc-900 dark:text-white hover:text-blue-600 cursor-pointer"
                        >
                          {event.title}
                        </h3>
                        <p className="text-xs text-zinc-500 line-clamp-1">
                          {event.location.venueName}, {event.location.city}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 self-end sm:self-center">
                      <div className="text-right">
                        <span className="text-xs text-zinc-400 block">From</span>
                        <span className="text-base font-bold text-zinc-900 dark:text-white">
                          {event.price === 0 ? 'FREE' : `$${event.price}`}
                        </span>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => setSelectedEvent(event)}
                          className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-xs font-semibold"
                        >
                          Details
                        </button>
                        <button
                          onClick={() => handleOpenBookModal(event)}
                          className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold shadow-md shadow-blue-500/20"
                        >
                          Book Pass
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>
        )}

        {/* VIEW 3: MY PASSES & BOOKINGS */}
        {currentView === 'my-bookings' && (
          <MyBookingsView
            bookings={bookings}
            onRefreshBookings={loadData}
            onExploreEvents={() => setCurrentView('explore')}
            onViewEvent={(eventId) => {
              const found = events.find((e) => e.id === eventId);
              if (found) setSelectedEvent(found);
            }}
          />
        )}

        {/* VIEW 4: ORGANIZER / ADMIN DASHBOARD */}
        {currentView === 'admin' && (
          <AdminDashboard
            onEventCreated={loadData}
            onViewEvent={(evt) => setSelectedEvent(evt)}
          />
        )}

      </main>

      {/* MODAL 1: Full Event Details View Modal */}
      {selectedEvent && (
        <EventDetailModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onBookTier={(evt, tier) => {
            setSelectedEvent(null);
            handleOpenBookModal(evt, tier);
          }}
        />
      )}

      {/* MODAL 2: Ticket Booking & Digital Pass Modal */}
      {bookingModalState.isOpen && (
        <BookingModal
          event={bookingModalState.event}
          initialTier={bookingModalState.initialTier}
          onClose={() => setBookingModalState({ isOpen: false, event: null, initialTier: null })}
          onBookingComplete={handleBookingCompleted}
        />
      )}

      {/* MODAL 3: Spotlight Search (⌘K) */}
      <SearchModal
        isOpen={searchModalOpen}
        onClose={() => setSearchModalOpen(false)}
        events={events}
        onSelectEvent={(evt) => setSelectedEvent(evt)}
      />

      {/* MODAL 4: AI Concierge Assistant Drawer */}
      <AIAssistantDrawer
        isOpen={aiDrawerOpen}
        onClose={() => setAiDrawerOpen(false)}
      />

      {/* MODAL 5: User & Demo Profile Switcher */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        currentUser={user}
        onUpdateUser={(updated) => setUser(updated)}
      />

      {/* Global Clean Footer */}
      <Footer
        onSelectCategory={handleSelectCategory}
        onExploreEvents={() => setCurrentView('explore')}
        onOpenAdmin={() => setCurrentView('admin')}
      />

    </div>
  );
}
