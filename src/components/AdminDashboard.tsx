import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  DollarSign, 
  Ticket, 
  Users, 
  Calendar, 
  Plus, 
  Trash2, 
  Edit3, 
  CheckCircle2, 
  TrendingUp, 
  X, 
  Search, 
  ExternalLink,
  ShieldCheck,
  Tag,
  Database
} from 'lucide-react';
import { EventItem, Booking, DashboardStats, EventCategory } from '../types';
import { formatCurrency, formatEventDate, formatEventTime } from '../lib/utils';
import { api } from '../lib/api';

interface AdminDashboardProps {
  onEventCreated: () => void;
  onViewEvent: (event: EventItem) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onEventCreated,
  onViewEvent,
}) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [dbStatus, setDbStatus] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'events' | 'bookings'>('overview');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // New Event Form State
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<EventCategory>('Tech & AI');
  const [newShortDesc, setNewShortDesc] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDate, setNewDate] = useState('2026-10-15');
  const [newTime, setNewTime] = useState('18:00');
  const [newVenue, setNewVenue] = useState('World Trade Convention Centre');
  const [newAddress, setNewAddress] = useState('747 Tech Corridor Avenue');
  const [newCity, setNewCity] = useState('Bengaluru');
  const [newState, setNewState] = useState('Karnataka');
  const [newIsVirtual, setNewIsVirtual] = useState(false);
  const [newImage, setNewImage] = useState('https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80');
  const [newPrice, setNewPrice] = useState(1499);
  const [newTierName, setNewTierName] = useState('General Admission');
  const [newTierCapacity, setNewTierCapacity] = useState(200);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const [statsData, eventsData, dbInfo] = await Promise.all([
        api.getDashboardStats(),
        api.getEvents(),
        api.getDbStatus().catch(() => null)
      ]);
      setStats(statsData);
      setEvents(eventsData);
      setDbStatus(dbInfo);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleDeleteEvent = async (id: string) => {
    if (!confirm('Are you sure you want to delete this event?')) return;
    try {
      await api.deleteEvent(id);
      fetchDashboardData();
      onEventCreated();
    } catch (err: any) {
      alert(err.message || 'Failed to delete event');
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      alert('Event title is required');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.createEvent({
        title: newTitle,
        slug: newTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        shortDescription: newShortDesc || 'Join us for an unforgettable live experience.',
        description: newDesc || 'Comprehensive event program featuring world-class speakers, interactive workshops, and high-value networking sessions.',
        category: newCategory,
        image: newImage,
        date: newDate,
        time: newTime,
        price: Number(newPrice),
        location: {
          venueName: newVenue,
          address: newAddress,
          city: newCity,
          state: newState,
          isVirtual: newIsVirtual,
        },
        ticketTiers: [
          {
            id: 'tier-custom-1',
            name: newTierName,
            price: Number(newPrice),
            description: 'Standard event admission pass.',
            totalCapacity: Number(newTierCapacity),
            availableQuantity: Number(newTierCapacity),
            perks: ['Full event access', 'Official digital badge', 'Access to recorded sessions']
          }
        ],
        organizer: {
          name: 'EventSphere Pro Hosts',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
          bio: 'Verified event curator and conference organizer.',
          verified: true,
          contactEmail: 'organizer@eventsphere.pro',
          rating: 4.9,
          totalEvents: 12
        },
        schedule: [
          { time: `${newTime} - 19:30`, title: 'Opening Remarks & Keynote', description: 'Welcome session and main presentation.' },
          { time: '19:30 - 21:00', title: 'Interactive Workshop & Networking', description: 'Collaborative breakout tracks and reception.' }
        ],
        featured: true,
        trending: true,
        tags: [newCategory, 'Featured', 'Live'],
        faq: [
          { question: 'What is the refund policy?', answer: 'Refunds are permitted up to 48 hours prior to start.' }
        ]
      });

      setShowCreateModal(false);
      fetchDashboardData();
      onEventCreated();
      alert('Event successfully created & published live!');
    } catch (err: any) {
      alert(err.message || 'Failed to create event');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredEvents = events.filter(e => 
    e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.location.city.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header & Create Event Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Organizer & Admin Hub
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">
              Live Control
            </span>
          </div>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1">
            Real-time analytics, inventory management, ticket revenue, and event publishing.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          {/* MongoDB Atlas Cluster Info Pill */}
          <div className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-xs">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <div className="flex items-center gap-1.5 font-medium text-zinc-700 dark:text-zinc-300">
              <Database className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>MongoDB Atlas: <span className="font-semibold text-zinc-900 dark:text-white">Keynote Events</span> (cluster0)</span>
            </div>
          </div>

          <button
            id="admin-create-event-btn"
            onClick={() => setShowCreateModal(true)}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-md shadow-blue-500/20 inline-flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Publish New Event</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          
          <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-2 shadow-xs">
            <div className="flex items-center justify-between text-zinc-500">
              <span className="text-xs font-medium">Total Revenue</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white">
              {formatCurrency(stats.totalRevenue)}
            </p>
            <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              +18.4% from last month
            </span>
          </div>

          <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-2 shadow-xs">
            <div className="flex items-center justify-between text-zinc-500">
              <span className="text-xs font-medium">Tickets Sold</span>
              <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center">
                <Ticket className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white">
              {stats.totalAttendees}
            </p>
            <span className="text-[11px] text-zinc-500">
              Across {stats.totalBookings} orders
            </span>
          </div>

          <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-2 shadow-xs">
            <div className="flex items-center justify-between text-zinc-500">
              <span className="text-xs font-medium">Active Events</span>
              <div className="w-8 h-8 rounded-xl bg-violet-100 dark:bg-violet-950/60 text-violet-600 flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white">
              {stats.totalEvents}
            </p>
            <span className="text-[11px] text-violet-600 font-semibold">
              100% Verified status
            </span>
          </div>

          <div className="p-5 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-2 shadow-xs">
            <div className="flex items-center justify-between text-zinc-500">
              <span className="text-xs font-medium">Attendance Rate</span>
              <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white">
              96.2%
            </p>
            <span className="text-[11px] text-zinc-500">
              Low cancellation index
            </span>
          </div>

        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
        {[
          { id: 'overview', label: 'Platform Overview & Feeds' },
          { id: 'events', label: `Manage Events (${events.length})` },
          { id: 'bookings', label: `Live Bookings Feed (${stats?.recentBookings.length || 0})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === tab.id
                ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Overview & Category Breakdown */}
      {activeTab === 'overview' && stats && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Category Revenue Breakdown */}
          <div className="lg:col-span-6 p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-4">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              Category Distribution & Ticket Revenue
            </h3>
            <div className="space-y-3">
              {stats.categoryBreakdown.map((cat) => (
                <div key={cat.category} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-zinc-800 dark:text-zinc-200">{cat.category} ({cat.count} events)</span>
                    <span className="text-zinc-900 dark:text-white font-bold">{formatCurrency(cat.revenue)}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full"
                      style={{ width: `${Math.max(12, Math.min(100, (cat.count / stats.totalEvents) * 100))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Ticket Tier Breakdown */}
          <div className="lg:col-span-6 p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-4">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              Ticket Tier Popularity
            </h3>
            <div className="space-y-3">
              {stats.ticketSalesByTier.map((t) => (
                <div key={t.tier} className="flex items-center justify-between p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 text-xs">
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">{t.tier}</span>
                  <span className="px-2.5 py-1 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 font-bold">
                    {t.count} tickets reserved
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: Manage Events Table */}
      {activeTab === 'events' && (
        <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              Published Events Database
            </h3>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search events..."
                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-xs focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-400 uppercase font-semibold">
                <tr>
                  <th className="py-3 px-3">Event</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Date & Venue</th>
                  <th className="py-3 px-3">Price</th>
                  <th className="py-3 px-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {filteredEvents.map((evt) => (
                  <tr key={evt.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-3">
                        <img src={evt.image} alt={evt.title} className="w-10 h-10 rounded-xl object-cover" />
                        <div>
                          <span className="font-bold text-zinc-900 dark:text-white block">{evt.title}</span>
                          <span className="text-[11px] text-zinc-400">{evt.location.city}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                        {evt.category}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-zinc-600 dark:text-zinc-300">
                      <div>{formatEventDate(evt.date)}</div>
                      <div className="text-[11px] text-zinc-400">{evt.location.venueName}</div>
                    </td>
                    <td className="py-3 px-3 font-bold text-zinc-900 dark:text-white">
                      {formatCurrency(evt.price)}
                    </td>
                    <td className="py-3 px-3 text-right space-x-1">
                      <button
                        onClick={() => onViewEvent(evt)}
                        className="p-1.5 rounded-lg text-zinc-500 hover:text-blue-600 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                        title="View event"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteEvent(evt.id)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                        title="Delete event"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Live Bookings Feed */}
      {activeTab === 'bookings' && stats && (
        <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 space-y-4">
          <h3 className="text-base font-bold text-zinc-900 dark:text-white">
            Attendee Registrations & Ticket Passes
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-400 uppercase font-semibold">
                <tr>
                  <th className="py-3 px-3">Reference</th>
                  <th className="py-3 px-3">Attendee</th>
                  <th className="py-3 px-3">Event</th>
                  <th className="py-3 px-3">Tier & Qty</th>
                  <th className="py-3 px-3">Amount</th>
                  <th className="py-3 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {stats.recentBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-blue-600 dark:text-blue-400">
                      {b.bookingReference}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-zinc-900 dark:text-white">{b.attendee.fullName}</div>
                      <div className="text-[11px] text-zinc-400">{b.attendee.email}</div>
                    </td>
                    <td className="py-3 px-3 text-zinc-800 dark:text-zinc-200 line-clamp-1 max-w-[200px]">
                      {b.eventTitle}
                    </td>
                    <td className="py-3 px-3 text-zinc-600 dark:text-zinc-300">
                      {b.ticketTierName} × {b.quantity}
                    </td>
                    <td className="py-3 px-3 font-bold text-zinc-900 dark:text-white">
                      {formatCurrency(b.totalAmount)}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        b.status === 'confirmed'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                      }`}>
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE EVENT MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden my-auto">
            
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-base font-bold text-zinc-900 dark:text-white">
                Create & Publish New Event
              </h2>
              <button onClick={() => setShowCreateModal(false)} className="text-zinc-400 hover:text-zinc-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
              
              <div className="space-y-1">
                <label className="font-semibold text-zinc-700 dark:text-zinc-300">Event Title *</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Next-Gen Fullstack Web Summit 2026"
                  className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-zinc-700 dark:text-zinc-300">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none"
                  >
                    <option value="Concerts">Concerts</option>
                    <option value="Tech & AI">Tech & AI</option>
                    <option value="Workshops">Workshops</option>
                    <option value="Seminars">Seminars</option>
                    <option value="Festivals">Festivals</option>
                    <option value="Arts & Theater">Arts & Theater</option>
                    <option value="Sports & Fitness">Sports & Fitness</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-zinc-700 dark:text-zinc-300">Base Ticket Price (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={newPrice}
                    onChange={(e) => setNewPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-zinc-700 dark:text-zinc-300">Date (YYYY-MM-DD)</label>
                  <input
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-zinc-700 dark:text-zinc-300">Start Time</label>
                  <input
                    type="time"
                    required
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1 col-span-2">
                  <label className="font-semibold text-zinc-700 dark:text-zinc-300">Venue Name</label>
                  <input
                    type="text"
                    value={newVenue}
                    onChange={(e) => setNewVenue(e.target.value)}
                    placeholder="e.g. City Auditorium"
                    className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-zinc-700 dark:text-zinc-300">City</label>
                  <input
                    type="text"
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    placeholder="e.g. San Francisco"
                    className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-zinc-700 dark:text-zinc-300">Cover Image URL</label>
                <input
                  type="url"
                  value={newImage}
                  onChange={(e) => setNewImage(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-zinc-700 dark:text-zinc-300">Short Summary</label>
                <textarea
                  value={newShortDesc}
                  onChange={(e) => setNewShortDesc(e.target.value)}
                  rows={2}
                  placeholder="Catchy 1-2 sentence overview for the event card..."
                  className="w-full px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-md shadow-blue-500/20"
                >
                  {isSubmitting ? 'Publishing...' : 'Publish Event Live'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
