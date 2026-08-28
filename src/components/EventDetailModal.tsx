import React, { useState, useEffect } from 'react';
import { 
  X, 
  Calendar, 
  Clock, 
  MapPin, 
  Share2, 
  ShieldCheck, 
  Ticket, 
  CheckCircle2, 
  ChevronRight, 
  Sparkles, 
  Video, 
  HelpCircle, 
  Mail, 
  Star, 
  ArrowLeft,
  Copy,
  Check
} from 'lucide-react';
import { EventItem, TicketTier } from '../types';
import { formatEventDate, formatEventTime, formatCurrency, calculateTimeRemaining } from '../lib/utils';

interface EventDetailModalProps {
  event: EventItem | null;
  onClose: () => void;
  onBookTier: (event: EventItem, tier: TicketTier) => void;
}

export const EventDetailModal: React.FC<EventDetailModalProps> = ({
  event,
  onClose,
  onBookTier,
}) => {
  const [selectedTier, setSelectedTier] = useState<TicketTier | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [activeTab, setActiveTab] = useState<'about' | 'schedule' | 'venue' | 'faq'>('about');
  
  // Real-time Countdown Timer State
  const [timeRemaining, setTimeRemaining] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false });

  useEffect(() => {
    if (event) {
      if (event.ticketTiers.length > 0) {
        setSelectedTier(event.ticketTiers[0]);
      }
      // Calculate initial countdown
      setTimeRemaining(calculateTimeRemaining(event.date, event.time));

      // Update timer every second
      const timer = setInterval(() => {
        setTimeRemaining(calculateTimeRemaining(event.date, event.time));
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [event]);

  if (!event) return null;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const remainingTickets = event.ticketTiers.reduce((sum, t) => sum + t.availableQuantity, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-md overflow-y-auto">
      <div 
        id="event-detail-modal-card"
        className="relative w-full max-w-5xl min-h-screen sm:min-h-0 bg-white dark:bg-zinc-900 sm:rounded-3xl border border-zinc-200/80 dark:border-zinc-800 overflow-hidden shadow-2xl flex flex-col my-auto"
      >
        {/* Floating Top Control Bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-4 sm:px-6 py-3.5 apple-glass border-b border-zinc-200/80 dark:border-zinc-800">
          <button
            id="detail-back-btn"
            onClick={onClose}
            className="flex items-center gap-2 text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white px-3 py-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Discovery</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              id="share-event-btn"
              onClick={handleCopyLink}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
              title="Share event link"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Copied!' : 'Share'}</span>
            </button>

            <button
              id="detail-close-btn"
              onClick={onClose}
              className="p-1.5 rounded-full text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Hero Header Poster */}
        <div className="relative h-64 sm:h-80 md:h-96 w-full overflow-hidden">
          <img
            src={event.bannerImage || event.image}
            alt={event.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/50 to-transparent" />
          
          <div className="absolute bottom-6 left-6 right-6 text-white space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-600 text-white backdrop-blur-md">
                {event.category}
              </span>
              {event.location.isVirtual && (
                <span className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-600 text-white backdrop-blur-md">
                  <Video className="w-3.5 h-3.5" />
                  <span>Virtual Interactive Stream</span>
                </span>
              )}
              {event.featured && (
                <span className="flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500 text-white backdrop-blur-md">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Featured Spotlight</span>
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight leading-tight">
              {event.title}
            </h1>

            {/* Quick Meta Row */}
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-zinc-300">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-blue-400" />
                <span>{formatEventDate(event.date, { showDay: true })}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-blue-400" />
                <span>{formatEventTime(event.time)} {event.endTime ? `- ${formatEventTime(event.endTime)}` : ''}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-blue-400" />
                <span>{event.location.isVirtual ? 'Online Access' : `${event.location.venueName}, ${event.location.city}`}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Live Countdown Ribbon */}
        <div className="bg-zinc-100 dark:bg-zinc-800/80 px-6 py-3 border-y border-zinc-200/80 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            <Clock className="w-4 h-4 text-blue-500 animate-pulse" />
            <span>Event Countdown:</span>
          </div>

          <div className="flex items-center gap-2 text-center font-mono">
            <div className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shadow-xs">
              <span className="text-sm sm:text-base font-bold text-blue-600 dark:text-blue-400">{timeRemaining.days}</span>
              <span className="text-[10px] text-zinc-400 block -mt-1">DAYS</span>
            </div>
            <span className="font-bold text-zinc-400">:</span>
            <div className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shadow-xs">
              <span className="text-sm sm:text-base font-bold text-blue-600 dark:text-blue-400">{timeRemaining.hours.toString().padStart(2, '0')}</span>
              <span className="text-[10px] text-zinc-400 block -mt-1">HRS</span>
            </div>
            <span className="font-bold text-zinc-400">:</span>
            <div className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shadow-xs">
              <span className="text-sm sm:text-base font-bold text-blue-600 dark:text-blue-400">{timeRemaining.minutes.toString().padStart(2, '0')}</span>
              <span className="text-[10px] text-zinc-400 block -mt-1">MIN</span>
            </div>
            <span className="font-bold text-zinc-400">:</span>
            <div className="px-2.5 py-1 rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 shadow-xs">
              <span className="text-sm sm:text-base font-bold text-blue-600 dark:text-blue-400">{timeRemaining.seconds.toString().padStart(2, '0')}</span>
              <span className="text-[10px] text-zinc-400 block -mt-1">SEC</span>
            </div>
          </div>
        </div>

        {/* Main Content & Sticky Booking Layout */}
        <div className="p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Details, Schedule, Organizer, Venue, FAQ (7 cols) */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* Section Tab Buttons */}
            <div className="flex items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-2">
              {[
                { id: 'about', label: 'About Event' },
                { id: 'schedule', label: 'Schedule' },
                { id: 'venue', label: 'Venue & Map' },
                { id: 'faq', label: 'FAQ' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    activeTab === tab.id
                      ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* TAB: About */}
            {activeTab === 'about' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-2">
                    Event Overview
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    {event.description}
                  </p>
                </div>

                {/* Event Tags */}
                <div>
                  <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                    Tags & Highlights
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {event.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-full text-xs bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Organizer Card */}
                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 flex items-start gap-4">
                  <img
                    src={event.organizer.avatar}
                    alt={event.organizer.name}
                    className="w-12 h-12 rounded-full object-cover shrink-0 border border-zinc-200 dark:border-zinc-700"
                  />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-bold text-zinc-900 dark:text-white">
                        {event.organizer.name}
                      </h4>
                      {event.organizer.verified && (
                        <span className="flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Verified
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      {event.organizer.bio}
                    </p>
                    <div className="flex items-center gap-4 pt-1 text-xs text-zinc-500">
                      <span className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                        {event.organizer.rating} Rating
                      </span>
                      <span>•</span>
                      <span>{event.organizer.totalEvents} Hosted Events</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: Schedule */}
            {activeTab === 'schedule' && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                  Program & Agenda
                </h3>
                <div className="relative border-l-2 border-blue-500/30 ml-3 pl-6 space-y-6">
                  {event.schedule.map((item, idx) => (
                    <div key={idx} className="relative group">
                      {/* Timeline dot */}
                      <div className="absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full bg-blue-600 border-2 border-white dark:border-zinc-900 shadow-xs" />
                      
                      <div className="p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/80 dark:border-zinc-800 space-y-1">
                        <span className="text-xs font-mono font-semibold text-blue-600 dark:text-blue-400">
                          {item.time}
                        </span>
                        <h4 className="text-sm font-bold text-zinc-900 dark:text-white">
                          {item.title}
                        </h4>
                        {item.speaker && (
                          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                            Speaker: {item.speaker}
                          </p>
                        )}
                        <p className="text-xs text-zinc-600 dark:text-zinc-400 pt-1">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: Venue & Map */}
            {activeTab === 'venue' && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                  Venue & Location
                </h3>
                
                <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 space-y-3">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-bold text-zinc-900 dark:text-white">
                        {event.location.venueName}
                      </h4>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        {event.location.address}, {event.location.city}, {event.location.state} {event.location.postalCode}
                      </p>
                    </div>
                  </div>

                  {/* Simulated Google Map Interactive Box */}
                  <div className="relative h-48 rounded-xl bg-zinc-200 dark:bg-zinc-800 overflow-hidden border border-zinc-300 dark:border-zinc-700 flex items-center justify-center">
                    <div className="absolute inset-0 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px] opacity-20" />
                    
                    {/* Simulated Google Maps Pin */}
                    <div className="relative flex flex-col items-center animate-bounce">
                      <div className="w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center shadow-lg">
                        <MapPin className="w-5 h-5 fill-white" />
                      </div>
                      <span className="px-2 py-0.5 mt-1 rounded bg-black/80 text-white text-[10px] font-bold">
                        {event.location.venueName}
                      </span>
                    </div>

                    <a
                      href={`https://maps.google.com/?q=${encodeURIComponent(`${event.location.venueName} ${event.location.address} ${event.location.city}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white text-xs font-semibold shadow-md hover:bg-zinc-100 transition-colors"
                    >
                      Open in Google Maps ↗
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: FAQ */}
            {activeTab === 'faq' && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                  Frequently Asked Questions
                </h3>
                <div className="space-y-3">
                  {event.faq.map((faqItem, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 space-y-1.5"
                    >
                      <h4 className="text-xs sm:text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                        <HelpCircle className="w-4 h-4 text-blue-500 shrink-0" />
                        {faqItem.question}
                      </h4>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 pl-6 leading-relaxed">
                        {faqItem.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Right Column: Ticket Tiers & Direct Reservation (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            <div className="p-5 rounded-3xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-800 space-y-4 sticky top-20">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                    Select Ticket Tier
                  </h3>
                  <p className="text-xs text-zinc-500">Instant digital pass generation</p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300">
                  {remainingTickets} Tickets Left
                </span>
              </div>

              {/* Tiers List */}
              <div className="space-y-3">
                {event.ticketTiers.map((tier) => {
                  const isSelected = selectedTier?.id === tier.id;
                  const isSoldOut = tier.availableQuantity === 0;

                  return (
                    <div
                      key={tier.id}
                      onClick={() => !isSoldOut && setSelectedTier(tier)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-white dark:bg-zinc-900 border-blue-600 dark:border-blue-500 shadow-md ring-2 ring-blue-500/20'
                          : 'bg-white/60 dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                      } ${isSoldOut ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-bold text-zinc-900 dark:text-white">
                            {tier.name}
                          </h4>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                            {tier.description}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-base font-bold text-zinc-900 dark:text-white">
                            {formatCurrency(tier.price)}
                          </span>
                        </div>
                      </div>

                      {/* Perks Checklist */}
                      <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800 space-y-1.5">
                        {tier.perks.map((perk, pIdx) => (
                          <div key={pIdx} className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            <span>{perk}</span>
                          </div>
                        ))}
                      </div>

                      {/* Availability progress bar */}
                      <div className="mt-3 pt-2">
                        <div className="flex justify-between text-[11px] text-zinc-500 mb-1">
                          <span>Availability</span>
                          <span>{tier.availableQuantity} / {tier.totalCapacity}</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-700 overflow-hidden">
                          <div
                            className="h-full bg-blue-600 rounded-full"
                            style={{ width: `${(tier.availableQuantity / tier.totalCapacity) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Book Action CTA */}
              <button
                id="modal-book-cta-btn"
                onClick={() => selectedTier && onBookTier(event, selectedTier)}
                disabled={!selectedTier || selectedTier.availableQuantity === 0}
                className="w-full py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Ticket className="w-4 h-4" />
                <span>Continue to Registration & Checkout</span>
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
