import React, { useState } from 'react';
import { 
  Sparkles, 
  Send, 
  ShieldCheck, 
  Heart, 
  Globe, 
  Check, 
  ArrowUpRight 
} from 'lucide-react';
import { EventCategory } from '../types';

interface FooterProps {
  onSelectCategory: (category: EventCategory | 'All') => void;
  onExploreEvents: () => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onSelectCategory,
  onExploreEvents,
  onOpenAdmin,
}) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.includes('@')) {
      setSubscribed(true);
      setTimeout(() => setSubscribed(false), 4000);
      setEmail('');
    }
  };

  const categories: EventCategory[] = [
    'Concerts',
    'Tech & AI',
    'Workshops',
    'Seminars',
    'Festivals',
    'Arts & Theater',
    'Sports & Fitness'
  ];

  return (
    <footer className="w-full bg-white dark:bg-zinc-950 border-t border-zinc-200/80 dark:border-zinc-800/80 text-zinc-600 dark:text-zinc-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16 space-y-12">
        
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          
          {/* Col 1: Brand & Tagline (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-violet-600 flex items-center justify-center text-white shadow-md">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="font-bold text-lg text-zinc-900 dark:text-white tracking-tight">
                EventSphere
              </span>
            </div>
            
            <p className="text-xs text-zinc-500 leading-relaxed max-w-sm">
              The premier platform for discovering live experiences, developer conferences, masterclasses, and community festivals. Experience seamless booking with Google Pay & Apple Pay.
            </p>

            {/* Newsletter Input */}
            <form onSubmit={handleSubscribe} className="space-y-2 pt-2">
              <span className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 block">
                Stay updated with weekend event drops:
              </span>
              <div className="flex gap-2 max-w-sm">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email..."
                  className="flex-1 px-3.5 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white text-xs focus:outline-none focus:border-blue-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 font-semibold hover:bg-zinc-800 transition-colors shrink-0"
                >
                  {subscribed ? 'Joined!' : 'Subscribe'}
                </button>
              </div>
              {subscribed && (
                <p className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
                  <Check className="w-3 h-3" />
                  Thanks for subscribing to our weekly spotlight digest!
                </p>
              )}
            </form>
          </div>

          {/* Col 2: Event Categories */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
              Browse Categories
            </h4>
            <ul className="space-y-2">
              {categories.slice(0, 5).map((cat) => (
                <li key={cat}>
                  <button
                    onClick={() => onSelectCategory(cat)}
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left"
                  >
                    {cat}
                  </button>
                </li>
              ))}
              <li>
                <button
                  onClick={onExploreEvents}
                  className="text-blue-600 dark:text-blue-400 font-medium flex items-center gap-1 hover:underline"
                >
                  <span>View All Categories</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: For Attendees */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
              For Attendees
            </h4>
            <ul className="space-y-2">
              <li>
                <button onClick={onExploreEvents} className="hover:text-zinc-900 dark:hover:text-white transition-colors">
                  Upcoming Events 2026
                </button>
              </li>
              <li>
                <a href="#passes" onClick={(e) => { e.preventDefault(); onExploreEvents(); }} className="hover:text-zinc-900 dark:hover:text-white">
                  Apple / Google Wallet Passes
                </a>
              </li>
              <li>
                <span className="text-zinc-400">100% Refund Guarantee</span>
              </li>
              <li>
                <span className="text-zinc-400">Venue Health & Safety</span>
              </li>
              <li>
                <span className="text-zinc-400">Terms & Privacy Policy</span>
              </li>
            </ul>
          </div>

          {/* Col 4: For Organizers */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
              For Organizers
            </h4>
            <ul className="space-y-2">
              <li>
                <button onClick={onOpenAdmin} className="text-blue-600 dark:text-blue-400 font-medium hover:underline flex items-center gap-1">
                  <span>Organizer Dashboard</span>
                  <ArrowUpRight className="w-3 h-3" />
                </button>
              </li>
              <li>
                <button onClick={onOpenAdmin} className="hover:text-zinc-900 dark:hover:text-white">
                  Publish An Event
                </button>
              </li>
              <li>
                <span className="text-zinc-400">Ticket Inventory Management</span>
              </li>
              <li>
                <span className="text-zinc-400">Real-time QR Scanners</span>
              </li>
              <li>
                <span className="text-zinc-400">Payouts & Finance</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Strip */}
        <div className="pt-8 border-t border-zinc-200/60 dark:border-zinc-800/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-zinc-500">
          <div className="flex items-center gap-2">
            <span>© 2026 EventSphere Platform Inc. Built with React & Node.js.</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
              API Services Operational
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 text-zinc-500">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
              256-bit SSL Secure Checkout
            </span>
          </div>
        </div>

      </div>
    </footer>
  );
};
