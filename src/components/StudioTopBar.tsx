import React from 'react';
import { AppWorkspace } from '../types/game';

interface StudioTopBarProps {
  activeWorkspace: AppWorkspace;
  onNavigate: (workspace: AppWorkspace) => void;
}

/**
 * Clean 3-zone Top Bar Contract:
 * [Brand wordmark] — [4 concise single-line nav links] — [1 primary CTA]
 */
export const StudioTopBar: React.FC<StudioTopBarProps> = ({ activeWorkspace, onNavigate }) => {
  return (
    <header className="w-full px-6 py-4 bg-[#111721] border-b border-white/10 flex items-center justify-between gap-8">
      {/* Zone 1: Single-line brand wordmark */}
      <button
        type="button"
        onClick={() => onNavigate('START')}
        className="font-display text-lg font-bold tracking-wide text-[#F7F3EA] hover:text-amber-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
      >
        SUNSTONE
      </button>

      {/* Zone 2: 4 concise single-line text nav links */}
      <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
        <button
          type="button"
          onClick={() => onNavigate('LEVELS')}
          className={`transition-colors cursor-pointer whitespace-nowrap shrink-0 pb-0.5 ${
            activeWorkspace === 'LEVELS'
              ? 'text-amber-300 border-b border-amber-400'
              : 'text-[#C8C0B4] hover:text-[#F7F3EA]'
          }`}
        >
          Levels
        </button>
        <button
          type="button"
          onClick={() => onNavigate('PRESENTATION')}
          className={`transition-colors cursor-pointer whitespace-nowrap shrink-0 pb-0.5 ${
            activeWorkspace === 'PRESENTATION'
              ? 'text-amber-300 border-b border-amber-400'
              : 'text-[#C8C0B4] hover:text-[#F7F3EA]'
          }`}
        >
          GD Deck
        </button>
        <button
          type="button"
          onClick={() => onNavigate('BALANCING')}
          className={`transition-colors cursor-pointer whitespace-nowrap shrink-0 pb-0.5 ${
            activeWorkspace === 'BALANCING'
              ? 'text-amber-300 border-b border-amber-400'
              : 'text-[#C8C0B4] hover:text-[#F7F3EA]'
          }`}
        >
          Balance &amp; Ads
        </button>
        <button
          type="button"
          onClick={() => onNavigate('CREDITS')}
          className={`transition-colors cursor-pointer whitespace-nowrap shrink-0 pb-0.5 ${
            activeWorkspace === 'CREDITS'
              ? 'text-amber-300 border-b border-amber-400'
              : 'text-[#C8C0B4] hover:text-[#F7F3EA]'
          }`}
        >
          Credits
        </button>
      </nav>

      {/* Zone 3: Single primary action */}
      <div className="shrink-0">
        <button
          type="button"
          onClick={() => onNavigate('GAME')}
          className="px-4 py-2 text-xs font-semibold text-[#12161E] bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          Play Now
        </button>
      </div>
    </header>
  );
};
