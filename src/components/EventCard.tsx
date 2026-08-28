import React from 'react';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Sparkles, 
  Ticket, 
  ShieldCheck, 
  Video, 
  ArrowUpRight 
} from 'lucide-react';
import { EventItem } from '../types';
import { formatEventDate, formatEventTime, formatCurrency } from '../lib/utils';

interface EventCardProps {
  event: EventItem;
  onSelectEvent: (event: EventItem) => void;
  onBookNow: (event: EventItem) => void;
}

export const EventCard: React.FC<EventCardProps> = ({
  event,
  onSelectEvent,
  onBookNow,
}) => {
  // Calculate total remaining seats across all tiers
  const remainingTickets = event.ticketTiers.reduce((sum, t) => sum + t.availableQuantity, 0);
  const isAlmostSoldOut = remainingTickets > 0 && remainingTickets <= 20;
  const isSoldOut = remainingTickets === 0;

  return (
    <div 
      id={`event-card-${event.id}`}
      className="apple-card group relative bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200/80 dark:border-zinc-800/80 overflow-hidden flex flex-col h-full shadow-xs hover:shadow-xl hover:shadow-zinc-900/5 dark:hover:shadow-zinc-950/50 transition-all duration-300"
    >
      {/* Event Image & Badges */}
      <div 
        className="relative h-48 sm:h-52 w-full overflow-hidden cursor-pointer"
        onClick={() => onSelectEvent(event)}
      >
        <img
          src={event.image}
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />
        
        {/* Subtle Dark Gradient Overlay for text contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          {/* Category Chip */}
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/90 dark:bg-zinc-900/90 text-zinc-900 dark:text-white backdrop-blur-md shadow-xs">
            {event.category}
          </span>

          {/* Virtual / In-Person Pill */}
          {event.location.isVirtual ? (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/90 text-white backdrop-blur-md shadow-xs">
              <Video className="w-3 h-3" />
              <span>Virtual</span>
            </span>
          ) : (
            event.featured && (
              <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-600/90 text-white backdrop-blur-md shadow-xs">
                <Sparkles className="w-3 h-3" />
                <span>Featured</span>
              </span>
            )
          )}
        </div>

        {/* Date Box on Image Bottom-Left */}
        <div className="absolute bottom-3 left-3 flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-black/60 backdrop-blur-md text-white border border-white/20 flex items-center gap-2 text-xs font-medium">
            <Calendar className="w-3.5 h-3.5 text-blue-400" />
            <span>{formatEventDate(event.date, { showDay: true, showYear: false })}</span>
            <span className="text-zinc-400">•</span>
            <span>{formatEventTime(event.time)}</span>
          </div>
        </div>

        {/* Almost sold out badge */}
        {isAlmostSoldOut && (
          <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-lg bg-amber-500 text-white text-[11px] font-bold shadow-md animate-pulse">
            Only {remainingTickets} left!
          </div>
        )}
      </div>

      {/* Card Content Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        
        <div className="space-y-2.5">
          {/* Title */}
          <h3 
            onClick={() => onSelectEvent(event)}
            className="text-lg font-bold text-zinc-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1 cursor-pointer"
          >
            {event.title}
          </h3>

          {/* Short Description */}
          <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
            {event.shortDescription}
          </p>
        </div>

        {/* Location & Organizer Info */}
        <div className="space-y-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/80 text-xs">
          {/* Location */}
          <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
            <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <span className="truncate">
              {event.location.isVirtual ? 'Global Interactive Stream' : `${event.location.venueName}, ${event.location.city}`}
            </span>
          </div>

          {/* Organizer */}
          <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400">
            <img
              src={event.organizer.avatar}
              alt={event.organizer.name}
              className="w-4 h-4 rounded-full object-cover"
            />
            <span className="truncate font-medium text-zinc-700 dark:text-zinc-300">
              {event.organizer.name}
            </span>
            {event.organizer.verified && (
              <ShieldCheck className="w-3.5 h-3.5 text-blue-500 shrink-0" title="Verified Organizer" />
            )}
          </div>
        </div>

        {/* Price & Action Row */}
        <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-3">
          <div>
            <span className="text-[11px] text-zinc-400 block font-medium">Starts from</span>
            <span className="text-base font-bold text-zinc-900 dark:text-white">
              {formatCurrency(event.price)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              id={`view-details-${event.id}`}
              onClick={() => onSelectEvent(event)}
              className="p-2 rounded-xl text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer border border-zinc-200 dark:border-zinc-700"
              title="View full schedule & details"
            >
              <ArrowUpRight className="w-4 h-4" />
            </button>

            <button
              id={`book-now-${event.id}`}
              onClick={() => onBookNow(event)}
              disabled={isSoldOut}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                isSoldOut
                  ? 'bg-zinc-200 dark:bg-zinc-800 text-zinc-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs shadow-blue-500/20 active:scale-95'
              }`}
            >
              <Ticket className="w-3.5 h-3.5" />
              <span>{isSoldOut ? 'Sold Out' : 'Book'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
