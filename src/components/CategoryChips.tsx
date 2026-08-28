import React from 'react';
import { 
  Layers, 
  Music, 
  Cpu, 
  Laptop, 
  BookOpen, 
  Sparkles, 
  Palette, 
  Activity 
} from 'lucide-react';
import { EventCategory, CategoryInfo } from '../types';

interface CategoryChipsProps {
  categories: CategoryInfo[];
  selectedCategory: EventCategory | 'All';
  onSelectCategory: (category: EventCategory | 'All') => void;
}

export const CategoryChips: React.FC<CategoryChipsProps> = ({
  categories,
  selectedCategory,
  onSelectCategory,
}) => {
  const getIcon = (catName: string) => {
    switch (catName) {
      case 'Concerts': return Music;
      case 'Tech & AI': return Cpu;
      case 'Workshops': return Laptop;
      case 'Seminars': return BookOpen;
      case 'Festivals': return Sparkles;
      case 'Arts & Theater': return Palette;
      case 'Sports & Fitness': return Activity;
      default: return Layers;
    }
  };

  const totalCount = categories.reduce((sum, c) => sum + c.count, 0);

  return (
    <div className="w-full overflow-x-auto py-2 scrollbar-none">
      <div className="flex items-center gap-2 min-w-max pb-1">
        {/* 'All Events' Chip */}
        <button
          id="category-chip-all"
          onClick={() => onSelectCategory('All')}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer ${
            selectedCategory === 'All'
              ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-md'
              : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700 dark:bg-zinc-800/80 dark:hover:bg-zinc-700 dark:text-zinc-300 border border-zinc-200/60 dark:border-zinc-700/50'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>All Events</span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
            selectedCategory === 'All'
              ? 'bg-white/20 text-white dark:bg-zinc-900/20 dark:text-zinc-900'
              : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-400'
          }`}>
            {totalCount}
          </span>
        </button>

        {/* Dynamic Category Chips */}
        {categories.map((cat) => {
          const Icon = getIcon(cat.name);
          const isSelected = selectedCategory === cat.name;
          return (
            <button
              key={cat.id}
              id={`category-chip-${cat.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
              onClick={() => onSelectCategory(cat.name)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer ${
                isSelected
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-md'
                  : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700 dark:bg-zinc-800/80 dark:hover:bg-zinc-700 dark:text-zinc-300 border border-zinc-200/60 dark:border-zinc-700/50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" style={{ color: isSelected ? undefined : cat.color }} />
              <span>{cat.name}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                isSelected
                  ? 'bg-white/20 text-white dark:bg-zinc-900/20 dark:text-zinc-900'
                  : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-400'
              }`}>
                {cat.count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
