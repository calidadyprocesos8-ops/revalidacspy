import React from 'react';
import { 
  Award, CheckCircle, XCircle, AlertTriangle, Star, RotateCcw, 
  ChevronRight, FileText, Check, HelpCircle, Stethoscope, Pill, Sparkles
} from 'lucide-react';
import { EvaluationData, RevalidaCase } from '../types';

interface EvaluationReportModalProps {
  isOpen: boolean;
  evaluation: EvaluationData | null;
  stationCase: RevalidaCase;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onRetry: () => void;
  onNextCase: () => void;
  onClose: () => void;
}

export const EvaluationReportModal: React.FC<EvaluationReportModalProps> = ({
  isOpen,
  evaluation,
  stationCase,
  isFavorite,
  onToggleFavorite,
  onRetry,
  onNextCase,
  onClose,
}) => {
  if (!isOpen || !evaluation) return null;

  const { totalScore, passed, pepResults, criteriaChecklist, feedback } = evaluation;

  const criteriaLabels: Array<{ key: keyof typeof criteriaChecklist; label: string }> = [
    { key: 'comunicacao', label: 'Comunicação e Acolhimento' },
    { key: 'anamnese', label: 'Anamnese e História Clínica' },
    { key: 'exameFisico', label: 'Exame Físico e Manobras' },
    { key: 'hipotesesDiagnosticas', label: 'Hipóteses Diagnósticas' },
    { key: 'solicitacaoExames', label: 'Solicitação e Interpretação de Exames' },
    { key: 'condutaTerapeutica', label: 'Conduta e Prescrição' },
    { key: 'orientacoes', label: 'Orientações ao Paciente / Família' },
    { key: 'segurancaEETica', label: 'Segurança do Paciente e Ética' },
    { key: 'organizacaoEOrdem', label: 'Organização e Cronologia da Consulta' },
    { key: 'usoCorretoPortugues', label: 'Uso Correto da Língua Portuguesa' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-auto text-slate-100 flex flex-col max-h-[92vh]">
        
        {/* Header Banner */}
        <div className={`p-6 text-slate-950 flex flex-col sm:flex-row items-center justify-between gap-4 ${
          passed 
            ? 'bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-600' 
            : 'bg-gradient-to-r from-rose-500 via-red-500 to-amber-600'
        }`}>
          <div className="space-y-1 text-center sm:text-left">
            <span className="text-xs font-black uppercase tracking-wider bg-slate-950/20 px-3 py-1 rounded-full text-slate-900 border border-slate-950/30">
              Relatório de Desempenho PEP • INEP Revalida
            </span>
            <h2 className="text-2xl font-black tracking-tight text-slate-950">
              {passed ? '🎉 APROVADO NA ESTAÇÃO!' : '⚠️ REPROVADO NA ESTAÇÃO'}
            </h2>
            <p className="text-xs font-semibold text-slate-900/90">
              {stationCase.title} ({stationCase.code})
            </p>
          </div>

          {/* Big Score Gauge */}
          <div className="flex items-center space-x-3 bg-slate-950/25 px-5 py-3 rounded-2xl border border-slate-950/30">
            <Award className="w-10 h-10 text-slate-950" />
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-900">Nota Final</div>
              <div className="text-3xl font-black text-slate-950">
                {totalScore.toFixed(0)} <span className="text-sm font-bold">/ 100 pts</span>
              </div>
            </div>
          </div>
        </div>

        {/* Content Section */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6 bg-slate-950/40">
          
          {/* 10 Criteria Checked Grid */}
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-300 flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span>Avaliação dos 10 Critérios Globais da Estação</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {criteriaLabels.map(({ key, label }) => {
                const isMet = criteriaChecklist[key];
                return (
                  <div
                    key={key}
                    className={`p-2.5 rounded-lg border flex items-center justify-between ${
                      isMet
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                    }`}
                  >
                    <span className="font-semibold">{label}</span>
                    <span className="flex items-center font-bold">
                      {isMet ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400 mr-1" />
                          <span>Adequado</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 text-rose-400 mr-1" />
                          <span>Pendente</span>
                        </>
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Itemized PEP Checklist Table */}
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-cyan-400 flex items-center space-x-2">
              <FileText className="w-4 h-4" />
              <span>Checklist PEP (Padrão Esperado de Procedimentos)</span>
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950 uppercase text-slate-400 font-bold border-b border-slate-800">
                  <tr>
                    <th className="p-2.5">Item do Checklist</th>
                    <th className="p-2.5">Desempenho</th>
                    <th className="p-2.5 text-right">Pontuação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {pepResults.map((res) => {
                    const originalPEP = stationCase.pep.find((p) => p.id === res.pepId);
                    return (
                      <tr key={res.pepId} className="hover:bg-slate-800/40">
                        <td className="p-2.5 font-medium text-slate-200">
                          {originalPEP?.item || `Item #${res.pepId}`}
                        </td>
                        <td className="p-2.5 font-bold">
                          <span className={`px-2 py-0.5 rounded text-[10px] ${
                            res.status === 'Adequado'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : res.status === 'Parcialmente Adequado'
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                              : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          }`}>
                            {res.status}
                          </span>
                        </td>
                        <td className="p-2.5 text-right font-mono font-bold text-slate-100">
                          {res.scoreAwarded.toFixed(2)} / {res.maxScore.toFixed(2)} pts
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pedagogical Feedback Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* What was done well */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <h4 className="text-xs uppercase font-extrabold text-emerald-400 flex items-center space-x-1.5">
                <Check className="w-4 h-4" />
                <span>O Que Foi Feito Corretamente</span>
              </h4>
              <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                {feedback.whatWasDoneWell.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            {/* What was missed */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <h4 className="text-xs uppercase font-extrabold text-rose-400 flex items-center space-x-1.5">
                <AlertTriangle className="w-4 h-4" />
                <span>O Que Foi Esquecido / Omitido</span>
              </h4>
              <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                {feedback.whatWasMissed.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            {/* Missed Questions */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <h4 className="text-xs uppercase font-extrabold text-amber-400 flex items-center space-x-1.5">
                <HelpCircle className="w-4 h-4" />
                <span>Perguntas Importantes Que Faltaram</span>
              </h4>
              <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                {feedback.missedQuestions.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            {/* Missed Exams */}
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
              <h4 className="text-xs uppercase font-extrabold text-cyan-400 flex items-center space-x-1.5">
                <Stethoscope className="w-4 h-4" />
                <span>Exames Não Solicitados</span>
              </h4>
              <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                {feedback.missedExams.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

          </div>

          {/* Expected Revalida Standard Answer */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-slate-900 to-slate-950 border border-emerald-500/30 space-y-2">
            <h4 className="text-xs uppercase font-extrabold text-emerald-400 flex items-center space-x-1.5">
              <Pill className="w-4 h-4" />
              <span>Conduta Ideal e Resposta Padrão Esperada na Prova</span>
            </h4>
            <p className="text-xs text-slate-200 leading-relaxed font-mono bg-slate-950 p-3 rounded-lg border border-slate-800 whitespace-pre-line">
              {feedback.expectedRevalidaAnswer}
            </p>
          </div>

        </div>

        {/* Footer Controls */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            onClick={onToggleFavorite}
            className={`w-full sm:w-auto px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center space-x-2 transition-all ${
              isFavorite
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            <Star className={`w-4 h-4 ${isFavorite ? 'fill-amber-400' : ''}`} />
            <span>{isFavorite ? 'Salvo nos Favoritos' : 'Favoritar Estação'}</span>
          </button>

          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <button
              onClick={onRetry}
              className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold text-xs flex items-center justify-center space-x-1.5 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Refazer Estação</span>
            </button>

            <button
              onClick={onNextCase}
              className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs flex items-center justify-center space-x-1.5 shadow-md shadow-emerald-500/20 transition-all"
            >
              <span>Próxima Estação</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
