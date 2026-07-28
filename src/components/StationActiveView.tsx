import React, { useState, useEffect, useRef } from 'react';
import { 
  Clock, Send, Stethoscope, TestTube2, CheckSquare, Flag, 
  User, AlertCircle, FileText, Sparkles, MessageSquare, ChevronDown, ChevronUp, Edit3
} from 'lucide-react';
import { RevalidaCase, ChatMessage } from '../types';
import { playTickSound, playTimeWarningSound } from '../utils/soundEffects';

interface StationActiveViewProps {
  stationCase: RevalidaCase;
  isRealExamMode: boolean;
  onFinishConsultation: (
    history: ChatMessage[],
    requestedPhysical: boolean,
    requestedLabs: boolean,
    userNotes: string,
    timeSpentSeconds: number
  ) => void;
  onOpenExamsModal: (showPhysical: boolean, showLabs: boolean) => void;
}

export const StationActiveView: React.FC<StationActiveViewProps> = ({
  stationCase,
  isRealExamMode,
  onFinishConsultation,
  onOpenExamsModal,
}) => {
  // Timer State (600 seconds = 10 minutes)
  const [timeLeft, setTimeLeft] = useState<number>(600);
  const [hasPhysicalRequested, setHasPhysicalRequested] = useState<boolean>(false);
  const [hasLabsRequested, setHasLabsRequested] = useState<boolean>(false);
  
  // Chat & Notes State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState<string>('');
  const [isPatientThinking, setIsPatientThinking] = useState<boolean>(false);
  const [candidateNotes, setCandidateNotes] = useState<string>('');
  const [isNotesOpen, setIsNotesOpen] = useState<boolean>(false);
  const [showScenarioAccordion, setShowScenarioAccordion] = useState<boolean>(true);

  const chatScrollRef = useRef<HTMLDivElement>(null);

  // Initial welcome greeting from system/patient
  useEffect(() => {
    setTimeLeft(600);
    setHasPhysicalRequested(false);
    setHasLabsRequested(false);
    setCandidateNotes('');
    
    setMessages([
      {
        id: 'sys-1',
        sender: 'system',
        text: `📍 Estação Iniciada: ${stationCase.title}. Duração máxima: 10 minutos. Você é o médico. Cumprimente o paciente e inicie a consulta.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  }, [stationCase.id]);

  // 10-Minute Countdown Timer
  useEffect(() => {
    if (timeLeft <= 0) {
      handleEndConsultation();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev === 180 || prev === 60) {
          playTimeWarningSound();
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  // Scroll chat to bottom
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isPatientThinking]);

  const timeSpentSeconds = 600 - timeLeft;

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Send doctor message to AI patient
  const handleSendMessage = async (textToSend?: string) => {
    const messageText = textToSend || inputMessage;
    if (!messageText.trim() || isPatientThinking) return;

    const userMsg: ChatMessage = {
      id: `doc-${Date.now()}`,
      sender: 'doctor',
      text: messageText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInputMessage('');
    setIsPatientThinking(true);
    playTickSound();

    try {
      const response = await fetch('/api/chat-patient', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stationCase,
          history: newHistory,
          userMessage: messageText.trim(),
        }),
      });

      const data = await response.json();
      const patientReply = data.reply || 'Doutor(a), não entendi bem. Pode repetir?';

      const patientMsg: ChatMessage = {
        id: `pat-${Date.now()}`,
        sender: 'patient',
        text: patientReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, patientMsg]);
    } catch (error) {
      console.error('Chat error:', error);
      // Local fallback using patient script
      const fallbackText = "Doutor(a), estou sentindo esse desconforto e gostaria de saber o que o(a) senhor(a) recomenda.";
      setMessages((prev) => [
        ...prev,
        {
          id: `pat-${Date.now()}`,
          sender: 'patient',
          text: fallbackText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsPatientThinking(false);
    }
  };

  const handleRequestPhysical = () => {
    setHasPhysicalRequested(true);
    const sysMsg: ChatMessage = {
      id: `sys-${Date.now()}`,
      sender: 'system',
      text: '🩺 Exame Físico solicitado. Verifique os dados e vitais nos Impressos.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages((prev) => [...prev, sysMsg]);
    onOpenExamsModal(true, hasLabsRequested);
  };

  const handleRequestLabs = () => {
    setHasLabsRequested(true);
    const sysMsg: ChatMessage = {
      id: `sys-${Date.now()}`,
      sender: 'system',
      text: '🧪 Exames Complementares/Laboratório solicitados. Impressos liberados.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages((prev) => [...prev, sysMsg]);
    onOpenExamsModal(hasPhysicalRequested, true);
  };

  const handleEndConsultation = () => {
    onFinishConsultation(
      messages,
      hasPhysicalRequested,
      hasLabsRequested,
      candidateNotes,
      timeSpentSeconds
    );
  };

  const quickQuestionChips = [
    'Olá, sou o médico. Qual seu nome e o motivo da consulta?',
    'Há quanto tempo os sintomas começaram e como eles evoluíram?',
    'Você tem febre, náuseas, vômitos ou alteração no xixi e cocô?',
    'Usa alguma medicação de uso contínuo ou tem alergias?',
    'Já teve alguma cirurgia prévia ou doença crônica?',
  ];

  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 py-4 space-y-4">
      
      {/* Sticky Station Header & Timer Bar */}
      <div className="sticky top-16 z-20 bg-slate-900/95 backdrop-blur-md border border-slate-800 rounded-2xl p-3 sm:p-4 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-3">
        
        {/* Patient Badge */}
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-emerald-400 font-bold">
            <User className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-black text-white text-sm sm:text-base">
                {stationCase.scenario.patientName}
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold border border-slate-700">
                {stationCase.scenario.patientAge} • {stationCase.scenario.patientSex}
              </span>
            </div>
            <p className="text-xs text-emerald-400 font-medium line-clamp-1">
              {stationCase.code} — {stationCase.specialty}
            </p>
          </div>
        </div>

        {/* Floating 10-Min Timer Gauge */}
        <div className={`flex items-center space-x-2 px-4 py-2 rounded-xl border font-mono font-black text-lg transition-all ${
          timeLeft <= 60
            ? 'bg-rose-500/20 text-rose-400 border-rose-500/50 animate-bounce'
            : timeLeft <= 180
            ? 'bg-amber-500/20 text-amber-400 border-amber-500/50'
            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
        }`}>
          <Clock className={`w-5 h-5 ${timeLeft <= 60 ? 'animate-spin' : ''}`} />
          <span>{formatTimer(timeLeft)}</span>
          <span className="text-[10px] uppercase font-sans font-extrabold text-slate-400">/ 10:00</span>
        </div>

        {/* Action Controls Group */}
        <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
          
          <button
            onClick={handleRequestPhysical}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 border transition-all ${
              hasPhysicalRequested
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
            }`}
          >
            <Stethoscope className="w-4 h-4 text-emerald-400" />
            <span className="hidden md:inline">Exame Físico</span>
          </button>

          <button
            onClick={handleRequestLabs}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center space-x-1.5 border transition-all ${
              hasLabsRequested
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
            }`}
          >
            <TestTube2 className="w-4 h-4 text-cyan-400" />
            <span className="hidden md:inline">Exames Lab</span>
          </button>

          <button
            onClick={handleEndConsultation}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-400 hover:to-red-500 text-white font-bold text-xs flex items-center space-x-1.5 shadow-md shadow-rose-500/20 active:scale-95 transition-all"
          >
            <Flag className="w-4 h-4" />
            <span>Encerrar</span>
          </button>

        </div>
      </div>

      {/* Accordion Scenario Card ("Instruções para o Participante") */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-md">
        <button
          onClick={() => setShowScenarioAccordion(!showScenarioAccordion)}
          className="w-full p-4 bg-slate-900 hover:bg-slate-800/80 text-left flex items-center justify-between border-b border-slate-800 transition-all"
        >
          <div className="flex items-center space-x-2">
            <FileText className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-200">
              Instruções para o Participante (Cenário de Atuação)
            </span>
          </div>
          {showScenarioAccordion ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </button>

        {showScenarioAccordion && (
          <div className="p-4 space-y-3 bg-slate-950/50 text-xs text-slate-300">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                <span className="font-bold text-slate-400 uppercase text-[10px] block">Local de Atuação:</span>
                <span className="text-slate-200 font-semibold">{stationCase.scenario.location}</span>
              </div>
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                <span className="font-bold text-slate-400 uppercase text-[10px] block">Infraestrutura Disponível:</span>
                <span className="text-slate-200 font-semibold">{stationCase.scenario.infrastructure.join(' • ')}</span>
              </div>
            </div>

            <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
              <span className="font-bold text-slate-400 uppercase text-[10px] block mb-1">Descrição do Caso:</span>
              <p className="text-slate-200 font-medium leading-relaxed">{stationCase.scenario.description}</p>
            </div>

            <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-1">
              <span className="font-bold text-emerald-400 uppercase text-[10px] block">Tarefas Requeridas nesta Estação:</span>
              <ul className="list-disc list-inside space-y-1 text-slate-200 font-medium">
                {stationCase.scenario.tasks.map((task, idx) => (
                  <li key={idx}>{task}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Main Console Grid: Chat + Candidate Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        
        {/* Chat Console (2 Columns) */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col h-[520px] shadow-xl overflow-hidden">
          
          {/* Chat Header */}
          <div className="p-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between text-xs">
            <div className="flex items-center space-x-2 font-bold text-slate-300">
              <MessageSquare className="w-4 h-4 text-emerald-400" />
              <span>Consultório Virtual - Diálogo com Paciente</span>
            </div>
            <span className="text-[10px] text-slate-500 italic">
              A IA simula o ator do Revalida em tempo real
            </span>
          </div>

          {/* Messages Stream */}
          <div ref={chatScrollRef} className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-950/30">
            {messages.map((msg) => {
              if (msg.sender === 'system') {
                return (
                  <div key={msg.id} className="text-center my-2">
                    <span className="inline-block px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700/80 text-[11px] font-semibold text-amber-300 shadow-sm">
                      {msg.text}
                    </span>
                  </div>
                );
              }

              const isDoctor = msg.sender === 'doctor';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isDoctor ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center space-x-1.5 mb-1 text-[10px] text-slate-400 font-semibold px-1">
                    <span>{isDoctor ? '👨‍⚕️ Você (Médico)' : `👤 ${stationCase.scenario.patientName}`}</span>
                    <span>•</span>
                    <span>{msg.timestamp}</span>
                  </div>
                  <div
                    className={`max-w-[85%] p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-sm ${
                      isDoctor
                        ? 'bg-emerald-600 text-white rounded-tr-none'
                        : 'bg-slate-800 text-slate-100 border border-slate-700 rounded-tl-none'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })}

            {isPatientThinking && (
              <div className="flex items-center space-x-2 text-xs text-slate-400 bg-slate-800/50 p-3 rounded-2xl w-fit border border-slate-800">
                <Sparkles className="w-4 h-4 text-amber-400 animate-spin" />
                <span>Paciente pensando na resposta...</span>
              </div>
            )}
          </div>

          {/* Quick Questions Chips */}
          <div className="p-2.5 bg-slate-950/70 border-t border-slate-800 overflow-x-auto flex space-x-2 scrollbar-none">
            {quickQuestionChips.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(chip)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-[11px] font-semibold whitespace-nowrap border border-slate-700 transition-all flex-shrink-0"
              >
                💬 {chip}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <div className="p-3 bg-slate-900 border-t border-slate-800 flex items-center space-x-2">
            <input
              type="text"
              placeholder="Digite sua pergunta ou conduta ao paciente..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={!inputMessage.trim() || isPatientThinking}
              className="p-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 font-bold transition-all flex-shrink-0 shadow-md shadow-emerald-500/20"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>

        </div>

        {/* Candidate Scratchpad / Hypotheses & Conduct Panel (1 Column) */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col h-[520px] shadow-xl space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center space-x-2">
              <Edit3 className="w-4 h-4 text-amber-400" />
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-200">
                Minhas Hipóteses & Condutas
              </h3>
            </div>
            <span className="text-[10px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
              Avaliadas pelo PEP
            </span>
          </div>

          <p className="text-[11px] text-slate-400 italic leading-snug">
            Escreva aqui suas hipóteses diagnósticas e conduta medicamentosa/orientações. A IA avaliará o que você verbalizou no chat E o que anotou nesta ficha!
          </p>

          <textarea
            value={candidateNotes}
            onChange={(e) => setCandidateNotes(e.target.value)}
            placeholder="Exemplo de anotação:&#10;1. Hipótese Diagnóstica: Dengue sem sinais de alarme&#10;2. Conduta: Hidratação oral 60ml/kg/dia, Paracetamol 750mg de 6/6h em caso de dor/febre, contraindicar AINEs/AAS, orientação sobre sinais de alarme e notificação no SINAN."
            className="flex-1 w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-500 font-mono resize-none leading-relaxed"
          />

          <button
            onClick={handleEndConsultation}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs flex items-center justify-center space-x-2 shadow-md shadow-emerald-500/20 active:scale-95 transition-all"
          >
            <CheckSquare className="w-4 h-4" />
            <span>Encerrar e Ver Avaliação PEP</span>
          </button>
        </div>

      </div>

    </div>
  );
};
