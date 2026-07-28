import React from 'react';
import { 
  BarChart3, Award, Clock, AlertTriangle, BookOpen, 
  TrendingUp, History, X, Trash2, CheckCircle2, XCircle
} from 'lucide-react';
import { UserStats, SpecialtyType } from '../types';

interface StatsDashboardModalProps {
  isOpen: boolean;
  stats: UserStats;
  onClearStats: () => void;
  onClose: () => void;
}

export const StatsDashboardModal: React.FC<StatsDashboardModalProps> = ({
  isOpen,
  stats,
  onClearStats,
  onClose,
}) => {
  if (!isOpen) return null;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}m ${secs}s`;
  };

  const specialties: SpecialtyType[] = [
    'Clínica Médica',
    'Pediatria',
    'Ginecologia e Obstetrícia',
    'Cirurgia Geral',
    'Medicina de Família e Comunidade',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-auto text-slate-100 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-5 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Inteligência & Estatísticas do Jogador</h2>
              <p className="text-xs text-slate-400">Desempenho histórico e identificação de fraquezas</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stats Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6 bg-slate-950/40">
          
          {/* Key Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center space-x-4">
              <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <div className="text-[10px] uppercase font-bold text-slate-400">Média Geral</div>
                <div className="text-2xl font-black text-emerald-400">
                  {stats.totalConsultations > 0 ? `${stats.averageScore.toFixed(1)} pts` : '--'}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center space-x-4">
              <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <div className="text-[10px] uppercase font-bold text-slate-400">Tempo Médio/Estação</div>
                <div className="text-2xl font-black text-cyan-300">
                  {stats.totalConsultations > 0 ? formatTime(stats.averageTimeSeconds) : '--'}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center space-x-4">
              <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <History className="w-6 h-6" />
              </div>
              <div>
                <div className="text-[10px] uppercase font-bold text-slate-400">Estações Concluídas</div>
                <div className="text-2xl font-black text-purple-300">
                  {stats.totalConsultations}
                </div>
              </div>
            </div>

          </div>

          {/* Specialty Performance Breakdown */}
          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
            <h3 className="text-xs uppercase font-extrabold tracking-wider text-slate-300 flex items-center space-x-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>Desempenho por Especialidade Médica</span>
            </h3>

            <div className="space-y-3">
              {specialties.map((spec) => {
                const specData = stats.specialtyScores[spec] || { total: 0, sum: 0 };
                const avg = specData.total > 0 ? specData.sum / specData.total : 0;
                return (
                  <div key={spec} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-200">{spec}</span>
                      <span className="text-slate-400 font-mono">
                        {specData.total > 0 ? `${avg.toFixed(1)} pts (${specData.total} est.)` : 'Sem registros'}
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                      <div
                        className={`h-full rounded-full transition-all ${
                          avg >= 70
                            ? 'bg-emerald-500'
                            : avg >= 50
                            ? 'bg-amber-500'
                            : 'bg-rose-500'
                        }`}
                        style={{ width: `${Math.min(100, Math.max(5, avg))}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Weakest Topics Warning */}
          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <h3 className="text-xs uppercase font-extrabold tracking-wider text-amber-400 flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4" />
              <span>Temas de Maior Dificuldade (Sugeridos para Reforço)</span>
            </h3>

            {stats.weakestTopics.length === 0 ? (
              <p className="text-xs text-slate-400 italic">
                Nenhuma vulnerabilidade detectada ainda. Continue praticando para gerar inteligência adaptativa!
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {stats.weakestTopics.map((topic, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-bold"
                  >
                    ⚠️ {topic}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* History List */}
          <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <h3 className="text-xs uppercase font-extrabold tracking-wider text-cyan-400 flex items-center space-x-2">
              <BookOpen className="w-4 h-4" />
              <span>Histórico das Últimas Estações Realizadas</span>
            </h3>

            {stats.history.length === 0 ? (
              <p className="text-xs text-slate-400 italic text-center py-4">
                Nenhum histórico registrado até o momento.
              </p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {stats.history.map((sess) => (
                  <div
                    key={sess.id}
                    className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div className="space-y-0.5">
                      <div className="font-bold text-white flex items-center space-x-2">
                        <span>{sess.caseTitle}</span>
                        {sess.evaluation.passed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-rose-400" />
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {sess.specialty} • {sess.date} • Tempo: {formatTime(sess.durationSeconds)}
                      </div>
                    </div>

                    <div className="text-right">
                      <span className={`px-2.5 py-1 rounded-md font-black font-mono ${
                        sess.evaluation.passed
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      }`}>
                        {sess.evaluation.totalScore.toFixed(0)} pts
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex items-center justify-between">
          <button
            onClick={onClearStats}
            className="px-3.5 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-semibold flex items-center space-x-1.5 transition-all"
          >
            <Trash2 className="w-4 h-4" />
            <span>Resetar Estatísticas</span>
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-all"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
};
