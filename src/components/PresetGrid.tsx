import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Layers, 
  FileCode, 
  Image as ImageIcon, 
  Music, 
  FileText, 
  Cpu, 
  ArrowRight,
  Info,
  Check
} from 'lucide-react';
import { CategoryType, PolyglotPreset, StrategyType } from '../types';
import { POLYGLOT_PRESETS } from '../engine/presets';

interface PresetGridProps {
  selectedPreset: PolyglotPreset;
  onSelectPreset: (preset: PolyglotPreset) => void;
}

const CATEGORIES: { id: CategoryType | 'all'; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'all', label: 'All Combinations', icon: Layers },
  { id: 'image_archive', label: 'Images & Archives', icon: ImageIcon },
  { id: 'audio_video', label: 'Audio & Video (MP4/MP3)', icon: Music },
  { id: 'document_web', label: 'Documents & Web', icon: FileText },
  { id: 'code_script', label: 'Code & Script Polyglots', icon: FileCode },
  { id: 'deep_chunks', label: 'Deep Chunks & Injection', icon: Cpu },
];

export const PresetGrid: React.FC<PresetGridProps> = ({
  selectedPreset,
  onSelectPreset,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryType | 'all'>('all');
  const [strategyFilter, setStrategyFilter] = useState<StrategyType | 'all'>('all');

  const filteredPresets = useMemo(() => {
    return POLYGLOT_PRESETS.filter((preset) => {
      const matchesCategory =
        selectedCategory === 'all' || preset.category === selectedCategory;
      const matchesStrategy =
        strategyFilter === 'all' || preset.strategy === strategyFilter;

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        preset.name.toLowerCase().includes(q) ||
        preset.formatA.toLowerCase().includes(q) ||
        preset.formatB.toLowerCase().includes(q) ||
        preset.extA.toLowerCase().includes(q) ||
        preset.extB.toLowerCase().includes(q) ||
        preset.shortSummary.toLowerCase().includes(q) ||
        preset.technicalMechanism.toLowerCase().includes(q);

      return matchesCategory && matchesStrategy && matchesSearch;
    });
  }, [searchQuery, selectedCategory, strategyFilter]);

  const complexityColor = (complexity: PolyglotPreset['complexity']) => {
    switch (complexity) {
      case 'Beginner':
        return 'text-emerald-400 bg-emerald-950/60 border-emerald-800/40';
      case 'Intermediate':
        return 'text-sky-400 bg-sky-950/60 border-sky-800/40';
      case 'Advanced':
        return 'text-amber-400 bg-amber-950/60 border-amber-800/40';
      case 'Expert':
        return 'text-rose-400 bg-rose-950/60 border-rose-800/40';
    }
  };

  return (
    <div className="space-y-4">
      {/* Category Pills & Search */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        {/* Category tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full scrollbar-thin">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                id={`cat-btn-${cat.id}`}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-cyan-500 text-slate-950 font-semibold shadow-sm shadow-cyan-500/20'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Search input */}
        <div className="relative min-w-[240px]">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            id="preset-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search combinations (e.g. zip, pdf, js)..."
            className="w-full bg-slate-900/90 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-colors"
          />
        </div>
      </div>

      {/* Preset Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[340px] overflow-y-auto p-1 pr-2 scrollbar-thin">
        {filteredPresets.map((preset) => {
          const isSelected = selectedPreset.id === preset.id;
          return (
            <div
              key={preset.id}
              onClick={() => onSelectPreset(preset)}
              id={`preset-card-${preset.id}`}
              className={`group relative p-3.5 rounded-xl border transition-all cursor-pointer text-left flex flex-col justify-between ${
                isSelected
                  ? 'bg-slate-900 border-cyan-500 shadow-md shadow-cyan-500/10 ring-1 ring-cyan-500/50'
                  : 'bg-slate-900/50 border-slate-800/80 hover:bg-slate-900 hover:border-slate-700'
              }`}
            >
              <div>
                {/* Header: Extensions & Complexity */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5 font-mono text-xs font-bold">
                    <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/50">
                      {preset.extA}
                    </span>
                    <span className="text-slate-500">+</span>
                    <span className="px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800/50">
                      {preset.extB}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${complexityColor(
                        preset.complexity
                      )}`}
                    >
                      {preset.complexity}
                    </span>
                    {isSelected && (
                      <span className="h-5 w-5 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center text-xs font-bold">
                        <Check className="h-3 w-3 stroke-[3]" />
                      </span>
                    )}
                  </div>
                </div>

                {/* Preset Title */}
                <h4 className="text-sm font-semibold text-slate-200 group-hover:text-cyan-300 transition-colors">
                  {preset.name}
                </h4>

                {/* Summary */}
                <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                  {preset.shortSummary}
                </p>
              </div>

              {/* Footer mechanism preview */}
              <div className="mt-3 pt-2.5 border-t border-slate-800/70 flex items-center justify-between text-[11px] text-slate-500">
                <span className="font-mono truncate max-w-[85%] text-slate-400">
                  ⚙️ {preset.forgeMethod}
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-600 group-hover:text-cyan-400 transition-colors shrink-0" />
              </div>
            </div>
          );
        })}

        {filteredPresets.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-500">
            <Info className="h-8 w-8 mx-auto mb-2 text-slate-600" />
            <p className="text-sm">No polyglot combinations match your search query.</p>
          </div>
        )}
      </div>
    </div>
  );
};
