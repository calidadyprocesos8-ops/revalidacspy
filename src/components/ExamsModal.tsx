import React, { useState } from 'react';
import { Stethoscope, TestTube2, FileText, Image as ImageIcon, Activity, X, Eye } from 'lucide-react';
import { RevalidaCase } from '../types';

interface ExamsModalProps {
  isOpen: boolean;
  stationCase: RevalidaCase;
  showPhysical: boolean;
  showLabs: boolean;
  onClose: () => void;
}

export const ExamsModal: React.FC<ExamsModalProps> = ({
  isOpen,
  stationCase,
  showPhysical,
  showLabs,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'physical' | 'labs' | 'imaging' | 'prints'>('physical');

  if (!isOpen) return null;

  const { physicalExam, complementaryExams } = stationCase;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md">
      <div className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-100 flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Impressos de Avaliação e Exames</h2>
              <p className="text-xs text-slate-400">Documentos liberais conforme solicitação médica</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Buttons */}
        <div className="flex border-b border-slate-800 bg-slate-950/60 p-2 space-x-2 overflow-x-auto">
          {showPhysical && (
            <button
              onClick={() => setActiveTab('physical')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'physical'
                  ? 'bg-emerald-500 text-slate-950 shadow-md'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Stethoscope className="w-4 h-4" />
              <span>Exame Físico</span>
            </button>
          )}

          {showLabs && complementaryExams.labs && (
            <button
              onClick={() => setActiveTab('labs')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'labs'
                  ? 'bg-cyan-500 text-slate-950 shadow-md'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <TestTube2 className="w-4 h-4" />
              <span>Laboratório</span>
            </button>
          )}

          {showLabs && (complementaryExams.imaging || complementaryExams.ecg) && (
            <button
              onClick={() => setActiveTab('imaging')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'imaging'
                  ? 'bg-purple-500 text-slate-950 shadow-md'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              <span>Imagem & ECG</span>
            </button>
          )}

          {complementaryExams.otherPrints && complementaryExams.otherPrints.length > 0 && (
            <button
              onClick={() => setActiveTab('prints')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'prints'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Outros Impressos</span>
            </button>
          )}
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5 bg-slate-950/40">
          
          {/* Physical Exam Tab */}
          {activeTab === 'physical' && showPhysical && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <h3 className="text-xs uppercase font-extrabold tracking-wider text-emerald-400">
                  Sinais Vitais
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {Object.entries(physicalExam.vitalSigns).map(([key, val]) => (
                    <div key={key} className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                      <div className="text-[10px] uppercase font-bold text-slate-400">{key}</div>
                      <div className="text-sm font-black text-slate-100">{val}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                <h3 className="text-xs uppercase font-extrabold tracking-wider text-emerald-400">
                  Exame Geral
                </h3>
                <p className="text-sm text-slate-200 leading-relaxed">
                  {physicalExam.generalExam}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
                <h3 className="text-xs uppercase font-extrabold tracking-wider text-emerald-400">
                  Exame Segmentar & Manobras
                </h3>
                <div className="space-y-2">
                  {Object.entries(physicalExam.segmentalExam).map(([key, val]) => (
                    <div key={key} className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                      <span className="font-bold text-xs text-emerald-300 uppercase block mb-1">{key}:</span>
                      <span className="text-xs text-slate-200 leading-normal">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Labs Tab */}
          {activeTab === 'labs' && showLabs && complementaryExams.labs && (
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
              <h3 className="text-xs uppercase font-extrabold tracking-wider text-cyan-400">
                Resultados dos Exames Laboratoriais
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-950 uppercase text-slate-400 font-bold border-b border-slate-800">
                    <tr>
                      <th className="p-2.5">Exame</th>
                      <th className="p-2.5">Resultado Obtido</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {Object.entries(complementaryExams.labs).map(([exam, result]) => (
                      <tr key={exam} className="hover:bg-slate-800/40">
                        <td className="p-2.5 font-bold text-slate-200">{exam}</td>
                        <td className="p-2.5 font-mono text-cyan-300 font-semibold">{result}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Imaging & ECG Tab */}
          {activeTab === 'imaging' && showLabs && (
            <div className="space-y-4">
              {complementaryExams.ecg && (
                <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                  <h3 className="text-xs uppercase font-extrabold tracking-wider text-purple-400 flex items-center space-x-1.5">
                    <Activity className="w-4 h-4" />
                    <span>Eletrocardiograma (ECG)</span>
                  </h3>
                  <div className="p-3 bg-slate-950 rounded-lg text-xs font-mono text-purple-200 border border-slate-800">
                    {complementaryExams.ecg}
                  </div>
                </div>
              )}

              {complementaryExams.imaging && Object.entries(complementaryExams.imaging).map(([title, laudo]) => (
                <div key={title} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                  <h3 className="text-xs uppercase font-extrabold tracking-wider text-purple-400 flex items-center space-x-1.5">
                    <ImageIcon className="w-4 h-4" />
                    <span>{title}</span>
                  </h3>
                  <p className="text-xs text-slate-200 bg-slate-950 p-3 rounded-lg border border-slate-800 leading-relaxed font-mono">
                    {laudo}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Other Prints Tab */}
          {activeTab === 'prints' && complementaryExams.otherPrints && (
            <div className="space-y-3">
              {complementaryExams.otherPrints.map((print, idx) => (
                <div key={idx} className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                  <h3 className="text-xs uppercase font-extrabold tracking-wider text-amber-400">
                    {print.title}
                  </h3>
                  <p className="text-xs text-slate-200 bg-slate-950 p-3 rounded-lg border border-slate-800 leading-relaxed whitespace-pre-line">
                    {print.content}
                  </p>
                </div>
              ))}
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 text-right">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-all"
          >
            Fechar Impressos
          </button>
        </div>

      </div>
    </div>
  );
};
