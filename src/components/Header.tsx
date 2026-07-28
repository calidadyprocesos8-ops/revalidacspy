import React from 'react';
import { Award, BarChart3, RotateCcw, Dices, ShieldAlert, Sparkles, BookOpen } from 'lucide-react';
import { UserStats } from '../types';

interface HeaderProps {
  stats: UserStats;
  isRealExamMode: boolean;
  onOpenStats: () => void;
  onOpenSelection: () => void;
  onTriggerRoulette: () => void;
  isConsultationActive: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  stats,
  isRealExamMode,
  onOpenStats,
  onOpenSelection,
  onTriggerRoulette,
  isConsultationActive,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-slate-900 border-b border-slate-800 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand & Logo */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={onOpenSelection}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-cyan-500 flex items-center justify-center text-white font-black text-xl shadow-md shadow-emerald-500/20">
            R
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-emerald-400 bg-clip-text text-transparent">
                Simulador Revalida
              </span>
              <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                OSCE 2026
              </span>
            </div>
            <p className="text-xs text-slate-400">Prova Prática de Habilidades Clínicas (INEP)</p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          
          {isRealExamMode && (
            <div className="hidden md:flex items-center space-x-1.5 px-3 py-1 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-semibold animate-pulse">
              <ShieldAlert className="w-4 h-4" />
              <span>Modo Exame Real</span>
            </div>
          )}

          {!isConsultationActive && (
            <button
              onClick={onTriggerRoulette}
              className="flex items-center space-x-2 px-3.5 py-2 rounded-lg bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-slate-950 font-bold text-xs sm:text-sm hover:brightness-110 active:scale-95 transition-all shadow-md shadow-amber-500/20"
            >
              <Dices className="w-4 h-4 animate-spin-slow" />
              <span>Roleta de Casos</span>
            </button>
          )}

          <button
            onClick={onOpenSelection}
            disabled={isConsultationActive && isRealExamMode}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all ${
              isConsultationActive && isRealExamMode
                ? 'opacity-40 cursor-not-allowed bg-slate-800 text-slate-400'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
            }`}
          >
            <BookOpen className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">Selecionar Estação</span>
          </button>

          <button
            onClick={onOpenStats}
            className="flex items-center space-x-2 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs sm:text-sm font-medium transition-all"
          >
            <BarChart3 className="w-4 h-4 text-cyan-400" />
            <div className="hidden sm:flex items-center space-x-1">
              <span>Média:</span>
              <span className="font-bold text-emerald-400">
                {stats.totalConsultations > 0 ? `${stats.averageScore.toFixed(0)} pts` : '--'}
              </span>
            </div>
          </button>

        </div>
      </div>
    </header>
  );
};
