export type SpecialtyType = 
  | 'Clínica Médica'
  | 'Pediatria'
  | 'Ginecologia e Obstetrícia'
  | 'Cirurgia Geral'
  | 'Medicina de Família e Comunidade';

export type DifficultyType = 'Fácil' | 'Médio' | 'Difícil' | 'Exame Real';

export interface PEPItem {
  id: number;
  item: string;
  inadequado: number;
  parcial?: number;
  adequado: number;
  description: string;
}

export interface RevalidaCase {
  id: string;
  code: string;
  title: string;
  specialty: SpecialtyType;
  difficulty: DifficultyType;
  scenario: {
    location: string;
    infrastructure: string[];
    description: string;
    tasks: string[];
    patientName: string;
    patientAge: string;
    patientSex: string;
    chiefComplaint: string;
  };
  patientScript: {
    personality: string;
    answers: Record<string, string>;
  };
  physicalExam: {
    vitalSigns: Record<string, string>;
    generalExam: string;
    segmentalExam: Record<string, string>;
    maneuversNote?: string;
  };
  complementaryExams: {
    labs?: Record<string, string>;
    imaging?: Record<string, string>;
    ecg?: string;
    otherPrints?: Array<{ title: string; content: string }>;
  };
  pep: PEPItem[];
  expectedDiagnosis: string;
  idealConduct: string[];
}

export interface ChatMessage {
  id: string;
  sender: 'doctor' | 'patient' | 'system';
  text: string;
  timestamp: string;
}

export interface PEPResult {
  pepId: number;
  status: 'Adequado' | 'Parcialmente Adequado' | 'Inadequado';
  scoreAwarded: number;
  maxScore: number;
  feedback: string;
}

export interface EvaluationData {
  totalScore: number;
  passed: boolean;
  pepResults: PEPResult[];
  criteriaChecklist: {
    comunicacao: boolean;
    anamnese: boolean;
    exameFisico: boolean;
    hipotesesDiagnosticas: boolean;
    solicitacaoExames: boolean;
    condutaTerapeutica: boolean;
    orientacoes: boolean;
    segurancaEETica: boolean;
    organizacaoEOrdem: boolean;
    usoCorretoPortugues: boolean;
  };
  feedback: {
    whatWasDoneWell: string[];
    whatWasMissed: string[];
    missedQuestions: string[];
    missedExams: string[];
    idealConductSummary: string[];
    expectedRevalidaAnswer: string;
  };
}

export interface StationSession {
  id: string;
  caseId: string;
  caseTitle: string;
  specialty: SpecialtyType;
  difficulty: DifficultyType;
  date: string;
  durationSeconds: number;
  evaluation: EvaluationData;
  isRealExamMode: boolean;
}

export interface UserStats {
  totalConsultations: number;
  averageScore: number;
  averageTimeSeconds: number;
  specialtyScores: Record<SpecialtyType, { total: number; sum: number }>;
  weakestTopics: string[];
  favoriteCaseIds: string[];
  history: StationSession[];
}
