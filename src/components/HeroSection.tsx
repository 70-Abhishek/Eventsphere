import React, { useState } from 'react';
import { 
  Search, 
  MapPin, 
  Calendar, 
  Sparkles, 
  ShieldCheck, 
  Ticket, 
  ArrowRight,
  TrendingUp
} from 'lucide-react';
import { EventCategory } from '../types';

interface HeroSectionProps {
  onSearchSubmit: (query: string, category: EventCategory | 'All') => void;
  onExploreAll: () => void;
  onOpenQuickEvent: (eventId: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onSearchSubmit,
  onExploreAll,
  onOpenQuickEvent
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<EventCategory | 'All'>('All');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(searchQuery, selectedCategory);
  };

  const trendingTags = [
    { label: '🔥 AI Summit 2026', query: 'AI' },
    { label: '⚡ Neon Music Fest', query: 'Horizon' },
    { label: '🎨 Spatial UI Masterclass', query: 'Design' },
    { label: '🏃 City Marathon', query: 'Marathon' },
    { label: '🌱 Clean Energy Seminar', query: 'Energy' }
  ];

  return (
    <section className="relative overflow-hidden pt-8 pb-16 md:pt-16 md:pb-24">
      {/* Subtle Apple-style background glow ambient gradients */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-blue-500/15 via-indigo-500/10 to-violet-500/15 blur-3xl -z-10 pointer-events-none rounded-full" />
      <div className="absolute top-10 right-10 w-72 h-72 bg-pink-500/10 blur-3xl -z-10 pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-6">
          
          {/* Top Pill Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200/60 dark:border-blue-800/60 text-blue-700 dark:text-blue-300 text-xs font-semibold shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 animate-pulse" />
            <span>Over 150+ Curated Live & Virtual Events for 2026</span>
          </div>

          {/* Main Title */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-zinc-950 dark:text-white leading-[1.12]">
            Discover & Book <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 dark:from-blue-400 dark:via-indigo-300 dark:to-violet-400 bg-clip-text text-transparent">
              Unforgettable Moments
            </span>
          </h1>

          {/* Subtitle */}
          <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300 max-w-2xl mx-auto leading-relaxed">
            The modern platform for premier concerts, developer summits, hands-on masterclasses, and community festivals. Instant digital passes with Apple Pay & Google Pay.
          </p>

          {/* Clean Integrated Search Bar Form */}
          <form
            id="hero-search-form"
            onSubmit={handleSubmit}
            className="mt-8 p-2 rounded-2xl sm:rounded-full bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 shadow-xl shadow-zinc-900/5 max-w-2xl mx-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
          >
            {/* Search Input */}
            <div className="flex-1 flex items-center gap-2.5 px-3 py-2">
              <Search className="w-5 h-5 text-zinc-400 shrink-0" />
              <input
                id="hero-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search event name, artist, speaker, or city..."
                className="w-full bg-transparent text-sm text-zinc-900 dark:text-white placeholder-zinc-400 focus:outline-none"
              />
            </div>

            {/* Category Dropdown inside Search Bar */}
            <div className="border-t sm:border-t-0 sm:border-l border-zinc-200 dark:border-zinc-800 px-3 py-2 flex items-center">
              <select
                id="hero-category-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as any)}
                aria-label="Filter events by category"
                className="bg-transparent text-xs font-medium text-zinc-700 dark:text-zinc-300 focus:outline-none cursor-pointer pr-2"
              >
                <option value="All">All Categories</option>
                <option value="Concerts">Concerts</option>
                <option value="Tech & AI">Tech & AI</option>
                <option value="Workshops">Workshops</option>
                <option value="Seminars">Seminars</option>
                <option value="Festivals">Festivals</option>
                <option value="Arts & Theater">Arts & Theater</option>
                <option value="Sports & Fitness">Sports & Fitness</option>
              </select>
            </div>

            {/* Submit Button */}
            <button
              id="hero-search-submit-btn"
              type="submit"
              className="px-6 py-2.5 rounded-xl sm:rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors shadow-md shadow-blue-500/20 cursor-pointer"
            >
              <span>Explore</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Trending Searches */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span className="flex items-center gap-1 font-medium">
              <TrendingUp className="w-3.5 h-3.5 text-blue-500" />
              Trending:
            </span>
            {trendingTags.map((tag) => (
              <button
                key={tag.label}
                type="button"
                onClick={() => {
                  setSearchQuery(tag.query);
                  onSearchSubmit(tag.query, 'All');
                }}
                className="px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 transition-colors cursor-pointer"
              >
                {tag.label}
              </button>
            ))}
          </div>

          {/* Trust Value Props Trio */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-10 border-t border-zinc-200/70 dark:border-zinc-800/70 max-w-2xl mx-auto">
            <div className="flex items-center justify-center sm:justify-start gap-2.5 text-xs text-zinc-600 dark:text-zinc-400">
              <div className="w-8 h-8 rounded-full bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-zinc-900 dark:text-white">100% Verified</p>
                <p className="text-[11px] text-zinc-500">Official organizers & tickets</p>
              </div>
            </div>

            <div className="flex items-center justify-center sm:justify-start gap-2.5 text-xs text-zinc-600 dark:text-zinc-400">
              <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-950/60 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                <Ticket className="w-4 h-4" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-zinc-900 dark:text-white">Instant Pass</p>
                <p className="text-[11px] text-zinc-500">Apple & Google Wallet pass</p>
              </div>
            </div>

            <div className="flex items-center justify-center sm:justify-start gap-2.5 text-xs text-zinc-600 dark:text-zinc-400">
              <div className="w-8 h-8 rounded-full bg-violet-100 dark:bg-violet-950/60 flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="text-left">
                <p className="font-semibold text-zinc-900 dark:text-white">Zero Hidden Fees</p>
                <p className="text-[11px] text-zinc-500">Transparent pricing upfront</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
