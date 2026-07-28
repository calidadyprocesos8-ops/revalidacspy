import React, { useState } from 'react';
import { 
  Dices, Stethoscope, Baby, HeartPulse, ShieldAlert, Scissors, Users, 
  BookOpen, Star, Target, CheckCircle2, Sparkles, X, Filter, Flame, ChevronRight
} from 'lucide-react';
import { RevalidaCase, SpecialtyType, DifficultyType, UserStats } from '../types';

interface CaseSelectionModalProps {
  isOpen: boolean;
  cases: RevalidaCase[];
  stats: UserStats;
  isRealExamMode: boolean;
  setIsRealExamMode: (value: boolean) => void;
  onSelectCase: (selectedCase: RevalidaCase) => void;
  onGenerateAICase: (specialty?: SpecialtyType, difficulty?: DifficultyType) => void;
  onTriggerRoulette: () => void;
  onClose: () => void;
  isGeneratingAI: boolean;
}

export const CaseSelectionModal: React.FC<CaseSelectionModalProps> = ({
  isOpen,
  cases,
  stats,
  isRealExamMode,
  setIsRealExamMode,
  onSelectCase,
  onGenerateAICase,
  onTriggerRoulette,
  onClose,
  isGeneratingAI,
}) => {
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyType>('Exame Real');
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const specialtiesList: Array<{ id: string; name: string; icon: any; color: string }> = [
    { id: 'all', name: '🎲 Sorteio Aleatório', icon: Dices, color: 'from-amber-500 to-orange-600' },
    { id: 'Clínica Médica', name: '🏥 Clínica Médica', icon: Stethoscope, color: 'from-blue-500 to-indigo-600' },
    { id: 'Pediatria', name: '👶 Pediatria', icon: Baby, color: 'from-sky-400 to-blue-600' },
    { id: 'Ginecologia e Obstetrícia', name: '🤰 Ginecologia e Obstetrícia', icon: HeartPulse, color: 'from-pink-500 to-rose-600' },
    { id: 'Cirurgia Geral', name: '🔪 Cirurgia / Urgência', icon: Scissors, color: 'from-red-500 to-orange-600' },
    { id: 'Medicina de Família e Comunidade', name: '👨‍👩‍👧 Medicina de Família', icon: Users, color: 'from-emerald-500 to-teal-600' },
    { id: 'weakest', name: '📚 Casos que Mais Errei', icon: BookOpen, color: 'from-purple-500 to-violet-600' },
    { id: 'favorites', name: '⭐ Casos Favoritos', icon: Star, color: 'from-amber-400 to-yellow-600' },
  ];

  const difficultiesList: DifficultyType[] = ['Fácil', 'Médio', 'Difícil', 'Exame Real'];

  const filteredCases = cases.filter((c) => {
    // Specialty / Mode filter
    if (selectedSpecialty === 'weakest') {
      const isWeak = stats.weakestTopics.some((topic) => 
        c.specialty.toLowerCase().includes(topic.toLowerCase()) || 
        c.title.toLowerCase().includes(topic.toLowerCase())
      );
      if (!isWeak) return false;
    } else if (selectedSpecialty === 'favorites') {
      if (!stats.favoriteCaseIds.includes(c.id)) return false;
    } else if (selectedSpecialty !== 'all' && c.specialty !== selectedSpecialty) {
      return false;
    }

    // Difficulty filter
    if (selectedDifficulty !== 'Exame Real' && c.difficulty !== selectedDifficulty) {
      // In Exame Real mode or fallback, accept
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        c.title.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.scenario.chiefComplaint.toLowerCase().includes(q) ||
        c.expectedDiagnosis.toLowerCase().includes(q)
      );
    }

    return true;
  });

  const handleQuickDraw = () => {
    if (filteredCases.length > 0) {
      const randomIndex = Math.floor(Math.random() * filteredCases.length);
      onSelectCase(filteredCases[randomIndex]);
    } else {
      onTriggerRoulette();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-auto text-slate-100 flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold flex items-center space-x-2 text-white">
              <span>Seleção e Sorteio de Estações</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                {cases.length} Estações Disponíveis
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Escolha a área, nível de dificuldade ou ative o Modo Exame Real
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Controls Bar */}
        <div className="p-5 space-y-4 bg-slate-950/50 border-b border-slate-800 overflow-y-auto">
          
          {/* Mode Badges Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {specialtiesList.map((spec) => {
              const isSelected = selectedSpecialty === spec.id;
              const Icon = spec.icon;
              return (
                <button
                  key={spec.id}
                  onClick={() => setSelectedSpecialty(spec.id)}
                  className={`p-2.5 rounded-xl border text-left transition-all flex items-center space-x-2 text-xs font-semibold ${
                    isSelected
                      ? `bg-gradient-to-r ${spec.color} text-slate-950 border-transparent shadow-md`
                      : 'bg-slate-800/70 hover:bg-slate-800 border-slate-700 text-slate-300'
                  }`}
                >
                  <Icon className={`w-4 h-4 flex-shrink-0 ${isSelected ? 'text-slate-950' : 'text-slate-400'}`} />
                  <span className="truncate">{spec.name}</span>
                </button>
              );
            })}
          </div>

          {/* Difficulty & Exam Mode Row */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-2">
            
            {/* Difficulty Pills */}
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Dificuldade:</span>
              <div className="flex bg-slate-800 p-1 rounded-xl border border-slate-700">
                {difficultiesList.map((diff) => (
                  <button
                    key={diff}
                    onClick={() => setSelectedDifficulty(diff)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                      selectedDifficulty === diff
                        ? 'bg-emerald-500 text-slate-950 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {diff === 'Fácil' && '🟢 '}
                    {diff === 'Médio' && '🟡 '}
                    {diff === 'Difícil' && '🔴 '}
                    {diff === 'Exame Real' && '🎓 '}
                    {diff}
                  </button>
                ))}
              </div>
            </div>

            {/* Modo Exame Real Toggle */}
            <label className="flex items-center space-x-3 p-2.5 rounded-xl bg-slate-800/80 border border-slate-700 cursor-pointer hover:bg-slate-800 transition-all">
              <input
                type="checkbox"
                checked={isRealExamMode}
                onChange={(e) => setIsRealExamMode(e.target.checked)}
                className="w-4 h-4 rounded text-emerald-500 focus:ring-emerald-500 bg-slate-900 border-slate-600"
              />
              <div className="text-xs">
                <div className="font-bold text-slate-200 flex items-center space-x-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                  <span>Modo "Exame Real"</span>
                </div>
                <div className="text-[10px] text-slate-400">
                  Timer rígido 10m • Sem troca de caso • Avaliação cega
                </div>
              </div>
            </label>

          </div>

          {/* Search & Action Trigger Bar */}
          <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
            <input
              type="text"
              placeholder="Buscar caso por palavra-chave (ex: Dengue, HELLP, Puerpério, Trauma)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />

            <button
              onClick={onTriggerRoulette}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs flex items-center justify-center space-x-2 shadow-md shadow-amber-500/20 active:scale-95 transition-all whitespace-nowrap"
            >
              <Dices className="w-4 h-4" />
              <span>Roleta de Casos</span>
            </button>

            <button
              onClick={() => onGenerateAICase(
                selectedSpecialty !== 'all' && selectedSpecialty !== 'weakest' && selectedSpecialty !== 'favorites'
                  ? (selectedSpecialty as SpecialtyType)
                  : undefined,
                selectedDifficulty
              )}
              disabled={isGeneratingAI}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-emerald-500/40 font-bold text-xs flex items-center justify-center space-x-2 active:scale-95 transition-all whitespace-nowrap disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4 text-emerald-400 animate-spin-slow" />
              <span>{isGeneratingAI ? 'Gerando Caso IA...' : 'Gerar Inédito por IA'}</span>
            </button>
          </div>
        </div>

        {/* Case List Grid */}
        <div className="p-5 overflow-y-auto flex-1 space-y-3">
          {filteredCases.length === 0 ? (
            <div className="p-12 text-center text-slate-400 space-y-3">
              <BookOpen className="w-12 h-12 mx-auto text-slate-600" />
              <p className="text-sm">Nenhum caso encontrado para os filtros selecionados.</p>
              <button
                onClick={() => {
                  setSelectedSpecialty('all');
                  setSelectedDifficulty('Exame Real');
                  setSearchQuery('');
                }}
                className="text-xs text-emerald-400 font-semibold underline hover:text-emerald-300"
              >
                Limpar Filtros
              </button>
            </div>
          ) : (
            filteredCases.map((c) => {
              const isFavorite = stats.favoriteCaseIds.includes(c.id);
              return (
                <div
                  key={c.id}
                  onClick={() => onSelectCase(c)}
                  className="p-4 rounded-xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/80 hover:border-emerald-500/50 cursor-pointer transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 group"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-[10px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {c.code}
                      </span>
                      <span className="text-xs font-semibold text-slate-300">
                        {c.specialty}
                      </span>
                      <span className="text-xs text-slate-500">•</span>
                      <span className="text-xs text-amber-400 font-medium">
                        {c.difficulty}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors">
                      {c.title}
                    </h3>

                    <p className="text-xs text-slate-300 italic line-clamp-2">
                      <span className="font-semibold text-slate-400">Paciente ({c.scenario.patientName}, {c.scenario.patientAge}):</span> "{c.scenario.chiefComplaint}"
                    </p>
                  </div>

                  <div className="flex items-center space-x-3 self-end md:self-center">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectCase(c);
                      }}
                      className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center space-x-1.5 shadow-md transition-all"
                    >
                      <span>Iniciar Estação</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

      </div>
    </div>
  );
};
