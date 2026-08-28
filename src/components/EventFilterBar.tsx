import React from 'react';
import { 
  SlidersHorizontal, 
  Search, 
  Calendar, 
  DollarSign, 
  LayoutGrid, 
  List, 
  X,
  RotateCcw
} from 'lucide-react';
import { FilterState, EventCategory } from '../types';

interface EventFilterBarProps {
  filters: FilterState;
  onFilterChange: (newFilters: Partial<FilterState>) => void;
  onResetFilters: () => void;
  totalResults: number;
  viewMode: 'grid' | 'list';
  setViewMode: (mode: 'grid' | 'list') => void;
}

export const EventFilterBar: React.FC<EventFilterBarProps> = ({
  filters,
  onFilterChange,
  onResetFilters,
  totalResults,
  viewMode,
  setViewMode,
}) => {
  const isFiltered = 
    filters.query !== '' || 
    filters.category !== 'All' || 
    filters.dateRange !== 'all' || 
    filters.priceRange !== 'all' || 
    filters.eventType !== 'all' ||
    filters.sortBy !== 'date_asc';

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200/80 dark:border-zinc-800 space-y-4 shadow-xs">
      {/* Top Search & Sort Row */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Search Input Box */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="events-filter-search-input"
            type="text"
            value={filters.query}
            onChange={(e) => onFilterChange({ query: e.target.value })}
            placeholder="Filter by title, venue, speaker, or keyword..."
            className="w-full pl-9.5 pr-8 py-2 text-xs sm:text-sm rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white placeholder-zinc-400 border border-transparent focus:border-blue-500 focus:bg-white dark:focus:bg-zinc-900 focus:outline-none transition-all"
          />
          {filters.query && (
            <button
              onClick={() => onFilterChange({ query: '' })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Sort & View Controls */}
        <div className="flex items-center gap-2 justify-between md:justify-end">
          {/* Sort Dropdown */}
          <div className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-300">
            <span className="hidden sm:inline text-zinc-400">Sort by:</span>
            <select
              id="sort-select"
              value={filters.sortBy}
              onChange={(e) => onFilterChange({ sortBy: e.target.value as any })}
              className="px-3 py-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-xs font-medium border border-zinc-200 dark:border-zinc-700 focus:outline-none cursor-pointer"
            >
              <option value="date_asc">Date: Upcoming first</option>
              <option value="date_desc">Date: Furthest first</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="popularity">Most Popular</option>
            </select>
          </div>

          {/* Grid vs List View Switcher */}
          <div className="flex items-center p-0.5 rounded-xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700">
            <button
              id="view-mode-grid"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-zinc-700 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
              }`}
              title="Grid view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              id="view-mode-list"
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-zinc-700 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
              }`}
              title="List view"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Pill Filter Quick Groups */}
      <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
        
        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          
          {/* Price Selector */}
          <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800/60 p-1 rounded-xl">
            {(['all', 'free', 'under50', 'paid'] as const).map((p) => (
              <button
                key={p}
                onClick={() => onFilterChange({ priceRange: p })}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  filters.priceRange === p
                    ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-xs'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                {p === 'all' ? 'All Prices' : p === 'free' ? 'Free Only' : p === 'under50' ? '< ₹999' : 'Paid'}
              </button>
            ))}
          </div>

          {/* Event Type (In-Person vs Virtual) */}
          <div className="flex items-center gap-1 bg-zinc-100 dark:bg-zinc-800/60 p-1 rounded-xl">
            {(['all', 'in_person', 'virtual'] as const).map((t) => (
              <button
                key={t}
                onClick={() => onFilterChange({ eventType: t })}
                className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                  filters.eventType === t
                    ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-xs'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                {t === 'all' ? 'Any Location' : t === 'in_person' ? 'In-Person' : 'Virtual Stream'}
              </button>
            ))}
          </div>

        </div>

        {/* Results Counter & Reset Button */}
        <div className="flex items-center gap-3">
          <span className="text-zinc-500 dark:text-zinc-400 text-xs">
            Found <strong className="text-zinc-900 dark:text-white">{totalResults}</strong> {totalResults === 1 ? 'event' : 'events'}
          </span>

          {isFiltered && (
            <button
              id="reset-filters-btn"
              onClick={onResetFilters}
              className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
