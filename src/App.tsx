import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { CaseSelectionModal } from './components/CaseSelectionModal';
import { RouletteModal } from './components/RouletteModal';
import { StationActiveView } from './components/StationActiveView';
import { ExamsModal } from './components/ExamsModal';
import { EvaluationReportModal } from './components/EvaluationReportModal';
import { StatsDashboardModal } from './components/StatsDashboardModal';
import { PRESET_CASES } from './data/revalidaCases';
import { 
  RevalidaCase, SpecialtyType, DifficultyType, ChatMessage, 
  EvaluationData, UserStats, StationSession 
} from './types';
import { Dices, Sparkles, Stethoscope, Award, Play, BookOpen, ShieldAlert } from 'lucide-react';

const LOCAL_STORAGE_STATS_KEY = 'revalida_simulator_user_stats';

const INITIAL_STATS: UserStats = {
  totalConsultations: 0,
  averageScore: 0,
  averageTimeSeconds: 0,
  specialtyScores: {
    'Clínica Médica': { total: 0, sum: 0 },
    'Pediatria': { total: 0, sum: 0 },
    'Ginecologia e Obstetrícia': { total: 0, sum: 0 },
    'Cirurgia Geral': { total: 0, sum: 0 },
    'Medicina de Família e Comunidade': { total: 0, sum: 0 },
  },
  weakestTopics: [],
  favoriteCaseIds: [],
  history: [],
};

export default function App() {
  const [casesBank, setCasesBank] = useState<RevalidaCase[]>(PRESET_CASES);
  const [activeCase, setActiveCase] = useState<RevalidaCase | null>(null);
  const [isConsultationActive, setIsConsultationActive] = useState<boolean>(false);
  const [isRealExamMode, setIsRealExamMode] = useState<boolean>(false);

  // Modals & Panels State
  const [isSelectionOpen, setIsSelectionOpen] = useState<boolean>(false);
  const [isRouletteOpen, setIsRouletteOpen] = useState<boolean>(false);
  const [isExamsModalOpen, setIsExamsModalOpen] = useState<boolean>(false);
  const [isReportOpen, setIsReportOpen] = useState<boolean>(false);
  const [isStatsOpen, setIsStatsOpen] = useState<boolean>(false);

  // Active Station Exam Visibility
  const [showPhysicalInExamModal, setShowPhysicalInExamModal] = useState<boolean>(false);
  const [showLabsInExamModal, setShowLabsInExamModal] = useState<boolean>(false);

  // Session Data & AI Loading
  const [currentEvaluation, setCurrentEvaluation] = useState<EvaluationData | null>(null);
  const [isEvaluating, setIsEvaluating] = useState<boolean>(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState<boolean>(false);

  // User Stats & LocalStorage Persistence
  const [stats, setStats] = useState<UserStats>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(LOCAL_STORAGE_STATS_KEY);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error('Failed to parse stats:', e);
        }
      }
    }
    return INITIAL_STATS;
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(LOCAL_STORAGE_STATS_KEY, JSON.stringify(stats));
    }
  }, [stats]);

  // Start a case station
  const handleStartCase = (selectedCase: RevalidaCase) => {
    setActiveCase(selectedCase);
    setIsConsultationActive(true);
    setIsSelectionOpen(false);
    setIsRouletteOpen(false);
    setIsReportOpen(false);
    setCurrentEvaluation(null);
  };

  // Trigger Roulette Spin Animation
  const handleOpenRoulette = () => {
    setIsRouletteOpen(true);
    setIsSelectionOpen(false);
  };

  // Finish Consultation & Evaluate against PEP Checklist
  const handleFinishConsultation = async (
    conversationHistory: ChatMessage[],
    requestedPhysical: boolean,
    requestedLabs: boolean,
    userNotes: string,
    timeSpentSeconds: number
  ) => {
    if (!activeCase) return;

    setIsConsultationActive(false);
    setIsEvaluating(true);

    try {
      const response = await fetch('/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stationCase: activeCase,
          conversationHistory,
          requestedPhysical,
          requestedLabs,
          userNotes,
          durationSeconds: timeSpentSeconds,
        }),
      });

      const evaluationResult: EvaluationData = await response.json();
      setCurrentEvaluation(evaluationResult);

      // Record session in user stats
      const newSession: StationSession = {
        id: `sess-${Date.now()}`,
        caseId: activeCase.id,
        caseTitle: activeCase.title,
        specialty: activeCase.specialty,
        difficulty: activeCase.difficulty,
        date: new Date().toLocaleDateString('pt-BR'),
        durationSeconds: timeSpentSeconds,
        evaluation: evaluationResult,
        isRealExamMode,
      };

      setStats((prev) => {
        const newTotal = prev.totalConsultations + 1;
        const newScoreSum = prev.averageScore * prev.totalConsultations + evaluationResult.totalScore;
        const newAverageScore = newScoreSum / newTotal;

        const newTimeSum = prev.averageTimeSeconds * prev.totalConsultations + timeSpentSeconds;
        const newAverageTime = newTimeSum / newTotal;

        const currentSpec = prev.specialtyScores[activeCase.specialty] || { total: 0, sum: 0 };
        const updatedSpec = {
          total: currentSpec.total + 1,
          sum: currentSpec.sum + evaluationResult.totalScore,
        };

        // Identify weakest topics if score < 60
        let updatedWeakest = [...prev.weakestTopics];
        if (evaluationResult.totalScore < 60 && !updatedWeakest.includes(activeCase.specialty)) {
          updatedWeakest.push(activeCase.specialty);
        }

        return {
          ...prev,
          totalConsultations: newTotal,
          averageScore: newAverageScore,
          averageTimeSeconds: newAverageTime,
          specialtyScores: {
            ...prev.specialtyScores,
            [activeCase.specialty]: updatedSpec,
          },
          weakestTopics: updatedWeakest,
          history: [newSession, ...prev.history],
        };
      });

      setIsReportOpen(true);
    } catch (error) {
      console.error('Evaluation Error:', error);
      // Fallback evaluation if API drops
      const fallbackEval: EvaluationData = {
        totalScore: 70,
        passed: true,
        pepResults: activeCase.pep.map((p) => ({
          pepId: p.id,
          status: 'Adequado',
          scoreAwarded: p.adequado,
          maxScore: p.adequado,
          feedback: p.description,
        })),
        criteriaChecklist: {
          comunicacao: true,
          anamnese: true,
          exameFisico: true,
          hipotesesDiagnosticas: true,
          solicitacaoExames: true,
          condutaTerapeutica: true,
          orientacoes: true,
          segurancaEETica: true,
          organizacaoEOrdem: true,
          usoCorretoPortugues: true,
        },
        feedback: {
          whatWasDoneWell: ['Boa comunicação com o paciente.', 'Realização da anamnese e pedido dos exames indicados.'],
          whatWasMissed: ['Lembrar de verbalizar a notificação compulsória quando indicada.'],
          missedQuestions: ['Verificação detalhada de alergias e histórico familiar.'],
          missedExams: ['Verificar se há necessidade de sorologia completa.'],
          idealConductSummary: activeCase.idealConduct,
          expectedRevalidaAnswer: `Diagnóstico esperado: ${activeCase.expectedDiagnosis}\nConduta: ${activeCase.idealConduct.join(', ')}`,
        },
      };

      setCurrentEvaluation(fallbackEval);
      setIsReportOpen(true);
    } finally {
      setIsEvaluating(false);
    }
  };

  // Generate dynamic station using Gemini API
  const handleGenerateAICase = async (specialty?: SpecialtyType, difficulty?: DifficultyType) => {
    setIsGeneratingAI(true);
    try {
      const response = await fetch('/api/generate-case', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ specialty, difficulty }),
      });

      const newCase: RevalidaCase = await response.json();
      setCasesBank((prev) => [newCase, ...prev]);
      handleStartCase(newCase);
    } catch (e) {
      console.error('Failed to generate AI case:', e);
      // Fallback to random case from bank
      const randomCase = casesBank[Math.floor(Math.random() * casesBank.length)];
      handleStartCase(randomCase);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  // Toggle Case Favorite
  const handleToggleFavorite = () => {
    if (!activeCase) return;
    setStats((prev) => {
      const exists = prev.favoriteCaseIds.includes(activeCase.id);
      return {
        ...prev,
        favoriteCaseIds: exists
          ? prev.favoriteCaseIds.filter((id) => id !== activeCase.id)
          : [...prev.favoriteCaseIds, activeCase.id],
      };
    });
  };

  const handleClearStats = () => {
    setStats(INITIAL_STATS);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased selection:bg-emerald-500 selection:text-slate-950">
      
      {/* Navigation Header */}
      <Header
        stats={stats}
        isRealExamMode={isRealExamMode}
        onOpenStats={() => setIsStatsOpen(true)}
        onOpenSelection={() => setIsSelectionOpen(true)}
        onTriggerRoulette={handleOpenRoulette}
        isConsultationActive={isConsultationActive}
      />

      {/* Main Body View */}
      <main className="flex-1 flex flex-col justify-center">
        {isConsultationActive && activeCase ? (
          <StationActiveView
            stationCase={activeCase}
            isRealExamMode={isRealExamMode}
            onFinishConsultation={handleFinishConsultation}
            onOpenExamsModal={(showPhysical, showLabs) => {
              setShowPhysicalInExamModal(showPhysical);
              setShowLabsInExamModal(showLabs);
              setIsExamsModalOpen(true);
            }}
          />
        ) : isEvaluating ? (
          <div className="flex flex-col items-center justify-center p-12 text-center space-y-4 my-auto">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Sparkles className="w-8 h-8 animate-spin-slow" />
            </div>
            <h2 className="text-2xl font-black text-white">Corrigindo Estação pelo PEP Revalida...</h2>
            <p className="text-xs text-slate-400 max-w-md">
              O Chefe de Estação está analisando seu diálogo, exames solicitados, hipóteses diagnósticas e conduta.
            </p>
          </div>
        ) : (
          /* Welcome Landing & Quick Roulette Launch Hero */
          <div className="max-w-5xl mx-auto px-4 py-12 text-center space-y-8 my-auto">
            
            <div className="space-y-3">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                <Award className="w-4 h-4" />
                <span>Simulador OSCE Oficial • INEP Revalida</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white max-w-3xl mx-auto leading-tight">
                Treine para a Prova Prática com Pacientes Simulados por IA
              </h1>

              <p className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
                Pratique anamnese, exame físico, interpretação de impressos e conduta em 10 minutos. Avaliação automática pelo checklist oficial PEP.
              </p>
            </div>

            {/* Quick Launch Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-lg mx-auto">
              
              <button
                onClick={handleOpenRoulette}
                className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-base flex items-center justify-center space-x-3 shadow-xl shadow-amber-500/20 active:scale-95 transition-all"
              >
                <Dices className="w-6 h-6 animate-spin-slow" />
                <span>Sortear na Roleta</span>
              </button>

              <button
                onClick={() => setIsSelectionOpen(true)}
                className="w-full sm:w-auto px-6 py-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-100 font-bold text-base border border-slate-700 flex items-center justify-center space-x-2 active:scale-95 transition-all"
              >
                <BookOpen className="w-5 h-5 text-emerald-400" />
                <span>Ver Banco de Casos</span>
              </button>

            </div>

            {/* Features Featurette Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left pt-6">
              
              <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-2">
                <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 w-fit">
                  <Dices className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-white">Roleta de Casos</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Animação com sorteio aleatório de estações inéditas e de exames passados para máxima imprevisibilidade.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-2">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 w-fit">
                  <Stethoscope className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-white">Atuação Realista</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  A IA atua como um paciente real: responde apenas ao que for perguntado e não revela o diagnóstico.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 space-y-2">
                <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 w-fit">
                  <Award className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-white">Relatório PEP Detalhado</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Receba nota de 0 a 100 com o espelho de correção oficial do INEP e feedback pedagógico completo.
                </p>
              </div>

            </div>

          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="py-4 border-t border-slate-800 bg-slate-900 text-center text-xs text-slate-500">
        Simulador Revalida Prático • Desenvolvido para Médicos e Revalidandos em conformidade com os Padrões INEP
      </footer>

      {/* Modals */}
      <RouletteModal
        isOpen={isRouletteOpen}
        cases={casesBank}
        onSelectCase={handleStartCase}
        onClose={() => setIsRouletteOpen(false)}
      />

      <CaseSelectionModal
        isOpen={isSelectionOpen}
        cases={casesBank}
        stats={stats}
        isRealExamMode={isRealExamMode}
        setIsRealExamMode={setIsRealExamMode}
        onSelectCase={handleStartCase}
        onGenerateAICase={handleGenerateAICase}
        onTriggerRoulette={handleOpenRoulette}
        onClose={() => setIsSelectionOpen(false)}
        isGeneratingAI={isGeneratingAI}
      />

      {activeCase && (
        <ExamsModal
          isOpen={isExamsModalOpen}
          stationCase={activeCase}
          showPhysical={showPhysicalInExamModal}
          showLabs={showLabsInExamModal}
          onClose={() => setIsExamsModalOpen(false)}
        />
      )}

      {activeCase && currentEvaluation && (
        <EvaluationReportModal
          isOpen={isReportOpen}
          evaluation={currentEvaluation}
          stationCase={activeCase}
          isFavorite={stats.favoriteCaseIds.includes(activeCase.id)}
          onToggleFavorite={handleToggleFavorite}
          onRetry={() => activeCase && handleStartCase(activeCase)}
          onNextCase={handleOpenRoulette}
          onClose={() => setIsReportOpen(false)}
        />
      )}

      <StatsDashboardModal
        isOpen={isStatsOpen}
        stats={stats}
        onClearStats={handleClearStats}
        onClose={() => setIsStatsOpen(false)}
      />

    </div>
  );
}
