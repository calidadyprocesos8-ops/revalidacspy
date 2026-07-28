import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Dices, Play, Sparkles, User, Clock, AlertCircle } from 'lucide-react';
import { RevalidaCase } from '../types';
import { playSpinTickSound, playWinGong } from '../utils/soundEffects';

interface RouletteModalProps {
  isOpen: boolean;
  cases: RevalidaCase[];
  onSelectCase: (selectedCase: RevalidaCase) => void;
  onClose: () => void;
}

export const RouletteModal: React.FC<RouletteModalProps> = ({
  isOpen,
  cases,
  onSelectCase,
  onClose,
}) => {
  const [isSpinning, setIsSpinning] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [landedCase, setLandedCase] = useState<RevalidaCase | null>(null);
  const [caseNumber, setCaseNumber] = useState<number>(1);

  const intervalRef = useRef<any>(null);

  const startSpin = () => {
    if (cases.length === 0) return;
    setIsSpinning(true);
    setLandedCase(null);

    let speed = 60; // initial fast tick ms
    let counter = 0;
    const totalTicks = 35; // ~3.5 seconds total spin

    const spin = () => {
      counter++;
      setCurrentIndex((prev) => (prev + 1) % cases.length);
      playSpinTickSound();

      if (counter < totalTicks) {
        // Slow down gradually
        if (counter > 20) speed += 15;
        if (counter > 28) speed += 35;
        intervalRef.current = setTimeout(spin, speed);
      } else {
        // Land on random case
        const randomIndex = Math.floor(Math.random() * cases.length);
        const finalCase = cases[randomIndex];
        const randomNum = Math.floor(Math.random() * 80) + 12;
        
        setCurrentIndex(randomIndex);
        setCaseNumber(randomNum);
        setLandedCase(finalCase);
        setIsSpinning(false);
        playWinGong();
      }
    };

    spin();
  };

  useEffect(() => {
    if (isOpen) {
      startSpin();
    }
    return () => {
      if (intervalRef.current) clearTimeout(intervalRef.current);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const currentDisplayCase = landedCase || cases[currentIndex] || cases[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-white"
      >
        {/* Modal Banner */}
        <div className="bg-gradient-to-r from-amber-600 via-orange-500 to-amber-500 p-4 text-slate-950 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Dices className="w-6 h-6 animate-spin-slow text-slate-950" />
            <h2 className="font-extrabold text-lg tracking-tight uppercase">
              Roleta da Revalidação
            </h2>
          </div>
          <span className="text-xs font-bold bg-slate-950/20 px-2.5 py-1 rounded-full text-slate-900 border border-slate-950/30">
            Sorteio Aleatório
          </span>
        </div>

        {/* Roulette Display Area */}
        <div className="p-6 text-center space-y-6">
          <div className="relative py-8 px-4 bg-slate-950 rounded-xl border border-slate-800 shadow-inner overflow-hidden flex flex-col items-center justify-center min-h-[220px]">
            
            {/* Spinning Light Effect */}
            <div className={`absolute inset-0 bg-gradient-to-b from-amber-500/10 via-transparent to-amber-500/10 pointer-events-none transition-opacity ${isSpinning ? 'opacity-100 animate-pulse' : 'opacity-30'}`} />

            <AnimatePresence mode="wait">
              <motion.div
                key={isSpinning ? currentIndex : 'final'}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -20, opacity: 0 }}
                transition={{ duration: isSpinning ? 0.05 : 0.3 }}
                className="space-y-3 z-10 w-full"
              >
                <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-bold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Caso #{isSpinning ? Math.floor(Math.random() * 90) + 10 : caseNumber}</span>
                </div>

                <div className="text-2xl font-black text-white tracking-wide">
                  {currentDisplayCase?.scenario.patientName}
                </div>

                <div className="flex items-center justify-center space-x-3 text-xs text-slate-400">
                  <span className="bg-slate-800 px-2.5 py-1 rounded-md text-slate-300 font-medium">
                    {currentDisplayCase?.scenario.patientAge}
                  </span>
                  <span>•</span>
                  <span className="bg-slate-800 px-2.5 py-1 rounded-md text-emerald-400 font-medium">
                    {currentDisplayCase?.specialty}
                  </span>
                </div>

                <div className="pt-2 px-4">
                  <div className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-1">
                    Motivo da Consulta:
                  </div>
                  <p className="text-sm font-semibold text-amber-200 italic bg-amber-500/10 border border-amber-500/20 rounded-lg p-3">
                    "{currentDisplayCase?.scenario.chiefComplaint}"
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Action Buttons */}
          {isSpinning ? (
            <div className="flex items-center justify-center space-x-2 text-amber-400 text-sm font-semibold animate-pulse py-3">
              <Dices className="w-5 h-5 animate-spin" />
              <span>Sorteando caso clínico...</span>
            </div>
          ) : (
            <div className="space-y-3 pt-2">
              <button
                onClick={() => {
                  if (landedCase) onSelectCase(landedCase);
                }}
                className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-base flex items-center justify-center space-x-2 shadow-lg shadow-emerald-500/25 active:scale-[0.98] transition-all"
              >
                <Play className="w-5 h-5 fill-slate-950" />
                <span>Iniciar Consulta (⏱️ 10 minutos)</span>
              </button>

              <div className="flex space-x-2">
                <button
                  onClick={startSpin}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-all flex items-center justify-center space-x-1.5"
                >
                  <Dices className="w-4 h-4 text-amber-400" />
                  <span>Sortear Outro</span>
                </button>
                <button
                  onClick={onClose}
                  className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 text-xs font-semibold border border-slate-700 transition-all"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
