import React, { useState, useEffect } from 'react';
import { 
  X, 
  Ticket, 
  User, 
  Mail, 
  Phone, 
  CreditCard, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowLeft, 
  ArrowRight, 
  Sparkles, 
  Tag, 
  QrCode, 
  Download, 
  Printer, 
  Calendar, 
  MapPin, 
  Check, 
  AlertCircle,
  Clock
} from 'lucide-react';
import confetti from 'canvas-confetti';
import QRCode from 'qrcode';
import { EventItem, TicketTier, Booking } from '../types';
import { formatCurrency, formatEventDate, formatEventTime } from '../lib/utils';
import { api } from '../lib/api';

interface BookingModalProps {
  event: EventItem | null;
  initialTier?: TicketTier | null;
  onClose: () => void;
  onBookingComplete: (booking: Booking) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  event,
  initialTier,
  onClose,
  onBookingComplete,
}) => {
  if (!event) return null;

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedTier, setSelectedTier] = useState<TicketTier>(
    initialTier || event.ticketTiers[0] || {
      id: 'default',
      name: 'General Admission',
      price: event.price,
      description: 'Standard Entry',
      totalCapacity: 100,
      availableQuantity: 50,
      perks: ['Standard event entry']
    }
  );
  const [quantity, setQuantity] = useState(1);

  // Attendee Form State
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  // Payment & Promo Code State
  const [paymentMethod, setPaymentMethod] = useState<'Apple Pay' | 'Google Pay' | 'Credit Card' | 'Free Pass'>('Apple Pay');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<{ code: string; discountAmount: number; description: string } | null>(null);
  const [promoError, setPromoError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedBooking, setCompletedBooking] = useState<Booking | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  // Math Calculations
  const unitPrice = selectedTier.price;
  const subtotal = unitPrice * quantity;
  const discountAmount = appliedPromo ? appliedPromo.discountAmount : 0;
  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const taxAmount = taxableAmount > 0 ? Number((taxableAmount * 0.08).toFixed(2)) : 0;
  const totalAmount = Number((taxableAmount + taxAmount).toFixed(2));

  // Generate QR code upon successful completion
  useEffect(() => {
    if (completedBooking) {
      QRCode.toDataURL(completedBooking.qrCodeData || completedBooking.bookingReference, {
        width: 256,
        margin: 1,
        color: { dark: '#000000', light: '#ffffff' }
      }).then(url => {
        setQrDataUrl(url);
      }).catch(err => console.error('QR Code error:', err));
    }
  }, [completedBooking]);

  const handleApplyPromo = async () => {
    if (!promoInput.trim()) return;
    setPromoError('');
    try {
      const res = await api.validatePromoCode(promoInput, subtotal);
      setAppliedPromo({
        code: promoInput.toUpperCase(),
        discountAmount: res.discountAmount,
        description: res.description
      });
    } catch (err: any) {
      setPromoError(err.message || 'Invalid promo code');
    }
  };

  const validateStep2 = (): boolean => {
    const errors: { [key: string]: string } = {};
    if (!fullName.trim()) errors.fullName = 'Full name is required';
    if (!email.trim() || !email.includes('@') || !email.includes('.')) {
      errors.email = 'A valid email address is required';
    }
    if (!phone.trim() || phone.length < 7) {
      errors.phone = 'Valid contact phone number is required';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNextStep = () => {
    if (step === 1) {
      setStep(2);
    } else if (step === 2) {
      if (validateStep2()) {
        if (totalAmount === 0) {
          setPaymentMethod('Free Pass');
        }
        setStep(3);
      }
    }
  };

  const handleConfirmBooking = async () => {
    setIsSubmitting(true);
    try {
      const result = await api.createBooking({
        eventId: event.id,
        ticketTierId: selectedTier.id,
        quantity,
        attendee: { fullName, email, phone, notes },
        promoCode: appliedPromo?.code,
        paymentMethod
      });

      setCompletedBooking(result.booking);
      setStep(4);
      onBookingComplete(result.booking);

      // Trigger Celebration Confetti
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch (err: any) {
      alert(err.message || 'Failed to complete booking. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-md overflow-y-auto">
      <div 
        id="booking-modal-container"
        className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 sm:rounded-3xl border border-zinc-200/80 dark:border-zinc-800 shadow-2xl overflow-hidden flex flex-col my-auto"
      >
        
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200/80 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-900/80">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-blue-600/10 text-blue-600 flex items-center justify-center">
              <Ticket className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-zinc-900 dark:text-white">
                {step === 4 ? 'Booking Confirmed!' : `Book Tickets • ${event.title}`}
              </h2>
              <p className="text-[11px] text-zinc-500">
                {step === 1 && 'Step 1 of 3: Select Tickets'}
                {step === 2 && 'Step 2 of 3: Attendee Information'}
                {step === 3 && 'Step 3 of 3: Payment & Summary'}
                {step === 4 && 'Digital Ticket & Boarding Pass'}
              </p>
            </div>
          </div>

          <button
            id="close-booking-modal-btn"
            onClick={onClose}
            className="p-1.5 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator Progress Line (Steps 1-3) */}
        {step < 4 && (
          <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-1">
            <div
              className="bg-blue-600 h-full transition-all duration-300"
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        )}

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto max-h-[75vh]">
          
          {/* STEP 1: Select Tier & Quantity */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-2">
                  Choose Ticket Tier
                </label>
                <div className="space-y-3">
                  {event.ticketTiers.map((tier) => {
                    const isSelected = selectedTier.id === tier.id;
                    const isSoldOut = tier.availableQuantity === 0;

                    return (
                      <div
                        key={tier.id}
                        onClick={() => !isSoldOut && setSelectedTier(tier)}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-600 dark:border-blue-500 ring-2 ring-blue-500/20'
                            : 'bg-white dark:bg-zinc-800/60 border-zinc-200 dark:border-zinc-700 hover:border-zinc-300'
                        } ${isSoldOut ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <span className="text-sm font-bold text-zinc-900 dark:text-white block">
                              {tier.name}
                            </span>
                            <span className="text-xs text-zinc-500 dark:text-zinc-400 block mt-0.5">
                              {tier.description}
                            </span>
                          </div>
                          <span className="text-base font-bold text-zinc-900 dark:text-white">
                            {formatCurrency(tier.price)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Quantity Counter */}
              <div className="flex items-center justify-between p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700">
                <div>
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-white">Number of Tickets</h4>
                  <p className="text-xs text-zinc-500">Max {Math.min(10, selectedTier.availableQuantity)} tickets per order</p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    className="w-9 h-9 rounded-xl bg-white dark:bg-zinc-700 border border-zinc-200 dark:border-zinc-600 font-bold text-zinc-700 dark:text-zinc-200 flex items-center justify-center hover:bg-zinc-100 disabled:opacity-40"
                  >
                    -
                  </button>
                  <span className="font-bold text-base text-zinc-900 dark:text-white min-w-[20px] text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(Math.min(selectedTier.availableQuantity, Math.min(10, quantity + 1)))}
                    disabled={quantity >= selectedTier.availableQuantity || quantity >= 10}
                    className="w-9 h-9 rounded-xl bg-white dark:bg-zinc-700 border border-zinc-200 dark:border-zinc-600 font-bold text-zinc-700 dark:text-zinc-200 flex items-center justify-center hover:bg-zinc-100 disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Subtotal Preview */}
              <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 flex items-center justify-between text-sm">
                <span className="text-blue-900 dark:text-blue-200 font-medium">
                  {quantity} × {selectedTier.name}
                </span>
                <span className="text-base font-bold text-blue-900 dark:text-blue-200">
                  {formatCurrency(subtotal)}
                </span>
              </div>
            </div>
          )}

          {/* STEP 2: Attendee Details Form */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Full Name *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="attendee-name-input"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Abhishek Kumar"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
                {formErrors.fullName && <p className="text-xs text-red-500">{formErrors.fullName}</p>}
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="attendee-email-input"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="abhishekk07920@gmail.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
                {formErrors.email && <p className="text-xs text-red-500">{formErrors.email}</p>}
                <p className="text-[11px] text-zinc-500">Your digital pass & QR code will be delivered here.</p>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Phone Number *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="attendee-phone-input"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
                {formErrors.phone && <p className="text-xs text-red-500">{formErrors.phone}</p>}
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Special Notes / Dietary Requirements (Optional)
                </label>
                <textarea
                  id="attendee-notes-input"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  placeholder="e.g. Accessibility seating or dietary restrictions..."
                  className="w-full px-4 py-2.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-700 text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          )}

          {/* STEP 3: Payment & Summary */}
          {step === 3 && (
            <div className="space-y-6">
              
              {/* Payment Method Selector (if not Free) */}
              {totalAmount > 0 ? (
                <div>
                  <label className="block text-xs font-bold text-zinc-700 dark:text-zinc-300 mb-2">
                    Select Payment Method
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    
                    {/* Apple Pay Button */}
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('Apple Pay')}
                      className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 ${
                        paymentMethod === 'Apple Pay'
                          ? 'bg-black text-white border-black dark:bg-white dark:text-black dark:border-white shadow-md'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
                      }`}
                    >
                      <span className="text-xs font-bold tracking-tight">Pay</span>
                      <span className="text-[10px] opacity-80">One-Tap Pay</span>
                    </button>

                    {/* Google Pay Button */}
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('Google Pay')}
                      className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 ${
                        paymentMethod === 'Google Pay'
                          ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 shadow-md'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
                      }`}
                    >
                      <span className="text-xs font-bold tracking-tight">G Pay</span>
                      <span className="text-[10px] opacity-80">Instant Google</span>
                    </button>

                    {/* Credit Card Button */}
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('Credit Card')}
                      className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 ${
                        paymentMethod === 'Credit Card'
                          ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700'
                      }`}
                    >
                      <CreditCard className="w-4 h-4" />
                      <span className="text-[10px] font-semibold">Card</span>
                    </button>
                  </div>

                  {/* Credit card form fields if chosen */}
                  {paymentMethod === 'Credit Card' && (
                    <div className="mt-4 p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700 space-y-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-300 mb-1">
                          Card Number
                        </label>
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="4532 •••• •••• 8892"
                          className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-600 text-sm focus:outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-300 mb-1">
                            Expiry
                          </label>
                          <input
                            type="text"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="MM/YY"
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-600 text-sm focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-zinc-600 dark:text-zinc-300 mb-1">
                            CVC
                          </label>
                          <input
                            type="text"
                            value={cardCvc}
                            onChange={(e) => setCardCvc(e.target.value)}
                            placeholder="123"
                            className="w-full px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-600 text-sm focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <div>
                    <h4 className="text-sm font-bold text-emerald-900 dark:text-emerald-300">Free Registration</h4>
                    <p className="text-xs text-emerald-700 dark:text-emerald-400">No payment card required. Immediate pass confirmation.</p>
                  </div>
                </div>
              )}

              {/* Promo Code Input Box */}
              {totalAmount > 0 && (
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Promotional Voucher Code
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        id="promo-code-input"
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                        placeholder="e.g. EARLYBIRD or STUDENT20"
                        className="w-full pl-9 pr-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white uppercase font-mono text-xs border border-zinc-200 dark:border-zinc-700 focus:outline-none"
                      />
                    </div>
                    <button
                      id="apply-promo-btn"
                      type="button"
                      onClick={handleApplyPromo}
                      className="px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 text-xs font-semibold hover:bg-zinc-800"
                    >
                      Apply
                    </button>
                  </div>
                  {appliedPromo && (
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-medium">
                      <Check className="w-3.5 h-3.5" />
                      {appliedPromo.description} applied (-{formatCurrency(appliedPromo.discountAmount)})
                    </p>
                  )}
                  {promoError && <p className="text-xs text-red-500">{promoError}</p>}
                </div>
              )}

              {/* Itemized Order Receipt Breakdown */}
              <div className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200 dark:border-zinc-800 space-y-2.5 text-xs">
                <div className="flex justify-between text-zinc-600 dark:text-zinc-300">
                  <span>{quantity} × {selectedTier.name} ({formatCurrency(unitPrice)})</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>

                {appliedPromo && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>Voucher ({appliedPromo.code})</span>
                    <span>-{formatCurrency(appliedPromo.discountAmount)}</span>
                  </div>
                )}

                {taxAmount > 0 && (
                  <div className="flex justify-between text-zinc-500">
                    <span>Estimated Tax (8%)</span>
                    <span>{formatCurrency(taxAmount)}</span>
                  </div>
                )}

                <div className="pt-2 border-t border-zinc-200 dark:border-zinc-700 flex justify-between text-sm font-bold text-zinc-900 dark:text-white">
                  <span>Total Amount</span>
                  <span>{formatCurrency(totalAmount)}</span>
                </div>
              </div>

            </div>
          )}

          {/* STEP 4: Confirmation & Boarding Pass with QR */}
          {step === 4 && completedBooking && (
            <div className="space-y-6">
              
              {/* Confirmed Banner */}
              <div className="text-center space-y-1">
                <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 mx-auto flex items-center justify-center mb-2">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                  You're Ready to Attend!
                </h3>
                <p className="text-xs text-zinc-500">
                  Confirmation sent to <strong className="text-zinc-800 dark:text-zinc-200">{completedBooking.attendee.email}</strong>
                </p>
              </div>

              {/* Digital Boarding Pass Card */}
              <div 
                id="printable-ticket"
                className="relative bg-gradient-to-b from-zinc-900 to-zinc-950 text-white rounded-3xl p-6 border border-zinc-800 shadow-2xl overflow-hidden"
              >
                {/* Top Notch decor */}
                <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-400" />
                    <span className="text-xs uppercase font-bold tracking-widest text-zinc-400">OFFICIAL EVENT PASS</span>
                  </div>
                  <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30">
                    {completedBooking.bookingReference}
                  </span>
                </div>

                {/* Event Info */}
                <div className="py-4 space-y-1">
                  <h4 className="text-lg font-bold text-white leading-tight">
                    {completedBooking.eventTitle}
                  </h4>
                  <p className="text-xs text-zinc-400">
                    Tier: <strong className="text-white">{completedBooking.ticketTierName}</strong> • Qty: <strong className="text-white">{completedBooking.quantity} Pass(es)</strong>
                  </p>
                </div>

                {/* Date & Location Grid */}
                <div className="grid grid-cols-2 gap-4 py-3 border-t border-zinc-800/80 text-xs">
                  <div>
                    <span className="text-zinc-500 block text-[10px]">DATE & TIME</span>
                    <span className="font-semibold text-zinc-200">
                      {formatEventDate(completedBooking.eventDate)} at {formatEventTime(completedBooking.eventTime)}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block text-[10px]">VENUE</span>
                    <span className="font-semibold text-zinc-200">
                      {completedBooking.eventVenue}
                    </span>
                  </div>
                </div>

                {/* Attendee & QR Code section */}
                <div className="pt-4 border-t border-dashed border-zinc-700 flex items-center justify-between gap-4">
                  <div>
                    <span className="text-zinc-500 block text-[10px]">ATTENDEE</span>
                    <span className="font-bold text-sm text-white block">
                      {completedBooking.attendee.fullName}
                    </span>
                    <span className="text-xs text-zinc-400">
                      Paid via {completedBooking.paymentMethod}
                    </span>
                  </div>

                  {/* Generated QR Code */}
                  <div className="bg-white p-1.5 rounded-xl shrink-0">
                    {qrDataUrl ? (
                      <img src={qrDataUrl} alt="Ticket QR" className="w-20 h-20" />
                    ) : (
                      <div className="w-20 h-20 bg-zinc-200 flex items-center justify-center">
                        <QrCode className="w-8 h-8 text-zinc-800" />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Apple & Google Wallet buttons */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => alert('Added to Apple Wallet!')}
                  className="py-2.5 px-3 rounded-2xl bg-black text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <span> Add to Apple Wallet</span>
                </button>
                <button
                  type="button"
                  onClick={() => alert('Saved to Google Wallet!')}
                  className="py-2.5 px-3 rounded-2xl bg-zinc-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-zinc-700 transition-colors cursor-pointer"
                >
                  <span>Save to Google Wallet</span>
                </button>
              </div>

              {/* Action Buttons: Print & Done */}
              <div className="flex gap-2">
                <button
                  id="print-ticket-btn"
                  type="button"
                  onClick={() => window.print()}
                  className="flex-1 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-semibold flex items-center justify-center gap-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Pass</span>
                </button>
                <button
                  id="done-ticket-btn"
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center justify-center transition-colors"
                >
                  Done
                </button>
              </div>

            </div>
          )}

        </div>

        {/* Modal Bottom Controls for Step 1, 2, 3 */}
        {step < 4 && (
          <div className="px-6 py-4 border-t border-zinc-200/80 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 flex items-center justify-between gap-3">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((step - 1) as any)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            ) : (
              <span className="text-xs text-zinc-500">
                100% Guaranteed Official Pass
              </span>
            )}

            {step < 3 ? (
              <button
                id="booking-next-step-btn"
                type="button"
                onClick={handleNextStep}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-md shadow-blue-500/20"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                id="booking-pay-btn"
                type="button"
                onClick={handleConfirmBooking}
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-semibold flex items-center gap-2 transition-all shadow-md shadow-blue-500/20 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Processing Pass...</span>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Pay {formatCurrency(totalAmount)} & Confirm</span>
                  </>
                )}
              </button>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
