import React, { useState } from 'react';
import { 
  Ticket, 
  Calendar, 
  Clock, 
  MapPin, 
  QrCode, 
  Printer, 
  Trash2, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight,
  ExternalLink,
  Download,
  X
} from 'lucide-react';
import QRCode from 'qrcode';
import { Booking } from '../types';
import { formatEventDate, formatEventTime, formatCurrency } from '../lib/utils';
import { api } from '../lib/api';

interface MyBookingsViewProps {
  bookings: Booking[];
  onRefreshBookings: () => void;
  onExploreEvents: () => void;
  onViewEvent: (eventId: string) => void;
}

export const MyBookingsView: React.FC<MyBookingsViewProps> = ({
  bookings,
  onRefreshBookings,
  onExploreEvents,
  onViewEvent,
}) => {
  const [selectedPass, setSelectedPass] = useState<Booking | null>(null);
  const [qrModalUrl, setQrModalUrl] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'confirmed' | 'cancelled'>('all');
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const handleOpenPass = async (booking: Booking) => {
    setSelectedPass(booking);
    try {
      const url = await QRCode.toDataURL(booking.qrCodeData || booking.bookingReference, {
        width: 300,
        margin: 1,
      });
      setQrModalUrl(url);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!confirm('Are you sure you want to cancel this booking? Your seat will be released.')) {
      return;
    }
    setCancellingId(bookingId);
    try {
      await api.cancelBooking(bookingId);
      onRefreshBookings();
    } catch (err: any) {
      alert(err.message || 'Failed to cancel booking');
    } finally {
      setCancellingId(null);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (filterStatus === 'confirmed') return b.status === 'confirmed';
    if (filterStatus === 'cancelled') return b.status === 'cancelled';
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white">
            My Event Passes
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500">
            Manage your digital tickets, download scannable boarding passes, and view event schedules.
          </p>
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700">
          {(['all', 'confirmed', 'cancelled'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all ${
                filterStatus === status
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              {status} ({bookings.filter(b => status === 'all' ? true : b.status === status).length})
            </button>
          ))}
        </div>
      </div>

      {/* Bookings List or Empty State */}
      {filteredBookings.length === 0 ? (
        <div className="text-center py-16 px-4 rounded-3xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 space-y-4 max-w-md mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 mx-auto flex items-center justify-center">
            <Ticket className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white">
              No passes found
            </h3>
            <p className="text-xs text-zinc-500">
              {filterStatus === 'all'
                ? "You haven't booked any event passes yet. Discover upcoming concerts, tech summits, and workshops today!"
                : `No ${filterStatus} passes found.`}
            </p>
          </div>
          <button
            onClick={onExploreEvents}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-md shadow-blue-500/20 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>Explore Events</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredBookings.map((booking) => {
            const isCancelled = booking.status === 'cancelled';

            return (
              <div
                key={booking.id}
                id={`booking-card-${booking.id}`}
                className={`apple-card rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 overflow-hidden shadow-xs hover:shadow-lg flex flex-col justify-between ${
                  isCancelled ? 'opacity-65' : ''
                }`}
              >
                {/* Event Image Banner & Status Header */}
                <div className="relative h-32 w-full overflow-hidden">
                  <img
                    src={booking.eventImage}
                    alt={booking.eventTitle}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-mono font-bold bg-white/90 dark:bg-zinc-900/90 text-zinc-900 dark:text-white backdrop-blur-md">
                      {booking.bookingReference}
                    </span>

                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                      isCancelled
                        ? 'bg-red-500 text-white'
                        : 'bg-emerald-500 text-white'
                    }`}>
                      {isCancelled ? 'Cancelled' : 'Confirmed Pass'}
                    </span>
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <h3 className="text-sm sm:text-base font-bold line-clamp-1">
                      {booking.eventTitle}
                    </h3>
                  </div>
                </div>

                {/* Details Section */}
                <div className="p-5 space-y-4 flex-1">
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="space-y-0.5">
                      <span className="text-[10px] uppercase font-semibold text-zinc-400">Date & Time</span>
                      <p className="font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-blue-500" />
                        {formatEventDate(booking.eventDate)}
                      </p>
                      <p className="text-zinc-500 text-[11px] pl-4.5">
                        {formatEventTime(booking.eventTime)}
                      </p>
                    </div>

                    <div className="space-y-0.5">
                      <span className="text-[10px] uppercase font-semibold text-zinc-400">Location</span>
                      <p className="font-semibold text-zinc-800 dark:text-zinc-200 flex items-center gap-1 truncate">
                        <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        {booking.eventVenue}
                      </p>
                      <p className="text-zinc-500 text-[11px] pl-4.5 truncate">
                        {booking.eventCity}
                      </p>
                    </div>
                  </div>

                  {/* Ticket Tier & Total */}
                  <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-zinc-900 dark:text-white block">
                        {booking.ticketTierName}
                      </span>
                      <span className="text-[11px] text-zinc-500">
                        {booking.quantity} {booking.quantity === 1 ? 'Attendee' : 'Attendees'} • {booking.paymentMethod}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-bold text-zinc-900 dark:text-white block">
                        {formatCurrency(booking.totalAmount)}
                      </span>
                      <span className="text-[10px] text-emerald-600 font-semibold">
                        Paid Full
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Action Controls Footer */}
                <div className="px-5 py-3.5 border-t border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/50 flex items-center justify-between gap-2">
                  <button
                    onClick={() => handleOpenPass(booking)}
                    className="flex-1 py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs shadow-blue-500/20"
                  >
                    <QrCode className="w-4 h-4" />
                    <span>View Digital Pass</span>
                  </button>

                  {!isCancelled && (
                    <button
                      onClick={() => handleCancelBooking(booking.id)}
                      disabled={cancellingId === booking.id}
                      className="p-2 rounded-xl text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                      title="Cancel reservation"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Interactive Pass Modal with Large QR Code */}
      {selectedPass && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-sm bg-gradient-to-b from-zinc-900 to-black text-white rounded-3xl p-6 border border-zinc-800 shadow-2xl space-y-5">
            <button
              onClick={() => setSelectedPass(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-zinc-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-1 pt-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-blue-400">OFFICIAL EVENT ADMISSION</span>
              <h3 className="text-base font-bold text-white leading-tight">
                {selectedPass.eventTitle}
              </h3>
              <p className="text-xs text-zinc-400">
                {selectedPass.ticketTierName} • {selectedPass.quantity} Ticket(s)
              </p>
            </div>

            {/* QR Code Container */}
            <div className="bg-white p-4 rounded-2xl mx-auto w-fit shadow-xl text-center">
              {qrModalUrl ? (
                <img src={qrModalUrl} alt="Pass QR" className="w-48 h-48 mx-auto" />
              ) : (
                <div className="w-48 h-48 bg-zinc-200 flex items-center justify-center">
                  <QrCode className="w-12 h-12 text-zinc-700" />
                </div>
              )}
              <span className="font-mono text-xs font-bold text-zinc-800 block mt-2">
                {selectedPass.bookingReference}
              </span>
            </div>

            <div className="space-y-2 text-center text-xs text-zinc-400">
              <p>Attendee: <strong className="text-white">{selectedPass.attendee.fullName}</strong></p>
              <p>{formatEventDate(selectedPass.eventDate)} at {formatEventTime(selectedPass.eventTime)}</p>
              <p className="text-[11px]">{selectedPass.eventVenue}</p>
            </div>

            {/* Print / Save button */}
            <div className="flex gap-2">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>Print Pass</span>
              </button>
              <button
                onClick={() => setSelectedPass(null)}
                className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
