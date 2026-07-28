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
  specialty: 'Clínica Médica' | 'Pediatria' | 'Ginecologia e Obstetrícia' | 'Cirurgia Geral' | 'Medicina de Família e Comunidade';
  difficulty: 'Fácil' | 'Médio' | 'Difícil' | 'Exame Real';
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
    spontaneousTriggerInfo?: string;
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

export const PRESET_CASES: RevalidaCase[] = [
  {
    id: 'case-dengue-2024-2',
    code: 'Estação 1 - 2024/2',
    title: 'Paciente com Febre e Cefaleia Há 4 Dias',
    specialty: 'Clínica Médica',
    difficulty: 'Exame Real',
    scenario: {
      location: 'Atenção Primária à Saúde - Unidade Básica de Saúde (UBS)',
      infrastructure: ['Consultórios', 'Laboratório de análises clínicas', 'Leito de observação', 'Ambulância para transporte'],
      description: 'Paciente de 21 anos procura atendimento com queixa de febre e cefaleia há 4 dias.',
      tasks: [
        'Realizar a anamnese direcionada à queixa principal do paciente.',
        'Solicitar/realizar exames físicos necessários à avaliação do caso e realizar a Prova do Laço.',
        'Solicitar exames complementares pertinentes ao caso.',
        'Verbalizar o diagnóstico, sua classificação de gravidade e elaborar a conduta terapêutica.'
      ],
      patientName: 'Marcos',
      patientAge: '21 anos',
      patientSex: 'Masculino',
      chiefComplaint: 'Febre alta e dor de cabeça há 4 dias'
    },
    patientScript: {
      personality: 'Calmo, porém bastante prostrado e preocupado se é algo grave.',
      answers: {
        'febre': 'Começou há 4 dias, medi em casa e deu 39,5°C.',
        'dor de cabeça': 'É forte, principalmente atrás dos olhos.',
        'outros sintomas': 'Sinto muita dor no corpo, fraqueza, cansaço e falta de apetite. Tive um pouco de enjoo.',
        'remedios': 'Tomei paracetamol pra febre, mas passa rápido e depois volta.',
        'viagens': 'Não viajei recente, nem entrei em água de enchente ou mato.',
        'mosquitos': 'No meu trabalho e perto de casa tem bastante pernilongo.',
        'alergia': 'Não tenho alergias nem tomo remédio controlado.',
        'sinais de alarme': 'Não tive dor de barriga forte, nem sangramento no nariz ou gengiva, nem vômitos repetidos.'
      }
    },
    physicalExam: {
      vitalSigns: {
        'PA': '120 x 80 mmHg',
        'FC': '101 bpm',
        'FR': '19 irpm',
        'Temp': '38,0 °C',
        'SatO2': '97% em ar ambiente'
      },
      generalExam: 'Regular estado geral, corado, hidratado, febril, sem exantema ou petéquias espontâneas.',
      segmentalExam: {
        'Cardiovascular': 'RCR 2T sem sopros',
        'Respiratório': 'MV fisiológico sem ruídos adventícios',
        'Abdome': 'Plano, flácido, indolor, sem visceromegalias',
        'Prova do Laço': 'Positiva (presença de 25 petéquias no quadrado de 2,5 cm no antebraço)'
      }
    },
    complementaryExams: {
      labs: {
        'Hemoglobina': '13,5 g/dL (VR: 13-17)',
        'Hematócrito': '40,5% (VR: 38-50%)',
        'Leucócitos': '8.500/mm³',
        'Plaquetas': '320.000/mm³ (VR: 150-400 mil)',
        'NS1': 'POSITIVO',
        'IgM Dengue': 'POSITIVO',
        'IgG Dengue': 'NEGATIVO'
      }
    },
    expectedDiagnosis: 'Dengue sem sinais de alarme (Grupo A)',
    idealConduct: [
      'Repouso e hidratação oral abundante (60-80 ml/kg/dia)',
      'Sintomáticos: Paracetamol ou Dipirona',
      'Contraindicar rigorosamente AINEs e Salicilatos (AAS)',
      'Orientar sinais de alarme (dor abdominal intensa, vômitos, sangramentos, tontura ao levantar)',
      'Notificação compulsória ao SINAN'
    ],
    pep: [
      { id: 1, item: 'Apresenta-se, cumprimenta o paciente e pergunta seu nome', inadequado: 0.0, parcial: 0.25, adequado: 0.5, description: 'Apresentação cordial e identificação' },
      { id: 2, item: 'Investiga sintomas associados (mialgia, artralgia, dor retro-orbitária, sintomas gripais, diarreia)', inadequado: 0.0, parcial: 0.4, adequado: 0.75, description: 'Anamnese dirigida' },
      { id: 3, item: 'Investiga sinais de alarme ou choque (dor abdominal, vômitos, sangramento, tontura)', inadequado: 0.0, parcial: 0.4, adequado: 0.75, description: 'Pesquisa ativa de gravidade' },
      { id: 4, item: 'Investiga história epidemiológica (mosquitos, viagens, contatos)', inadequado: 0.0, parcial: 0.4, adequado: 0.75, description: 'Anamnese epidemiológica' },
      { id: 5, item: 'Solicita hemograma e sorologia/NS1 para Dengue', inadequado: 0.0, adequado: 0.5, description: 'Solicitação de laboratório' },
      { id: 6, item: 'Realiza e descreve corretamente a Prova do Laço', inadequado: 0.0, adequado: 1.0, description: 'Execução da técnica da Prova do Laço' },
      { id: 7, item: 'Verbaliza diagnóstico de Dengue sem sinais de alarme (Grupo A)', inadequado: 0.0, parcial: 0.5, adequado: 1.0, description: 'Hipótese diagnóstica e estadiamento' },
      { id: 8, item: 'Orienta repouso e hidratação oral', inadequado: 0.0, parcial: 0.25, adequado: 0.5, description: 'Conduta hídrica' },
      { id: 9, item: 'Prescreve analgésico/antitérmico (Paracetamol/Dipirona) e PROÍBE AINEs/AAS', inadequado: 0.0, adequado: 1.5, description: 'Prescrição segura' },
      { id: 10, item: 'Orienta sinais de alarme e notificação no SINAN', inadequado: 0.0, parcial: 0.5, adequado: 1.5, description: 'Orientações finais e vigilância' }
    ]
  },
  {
    id: 'case-oclusao-arterial-2024-2',
    code: 'Estação 2 - 2024/2',
    title: 'Paciente com Dor Intensa em Perna Esquerda',
    specialty: 'Cirurgia Geral',
    difficulty: 'Exame Real',
    scenario: {
      location: 'Atenção Terciária - Hospital de Emergência',
      infrastructure: ['Ultrassonografia Doppler', 'Eletrocardiograma', 'Laboratório', 'Centro Cirúrgico'],
      description: 'Homem de 50 anos procura a emergência com dor intensa, súbita e constante na perna esquerda iniciada há 2 horas.',
      tasks: [
        'Realizar a anamnese dirigida aos sintomas isquêmicos e fatores de risco.',
        'Solicitar e interpretar o exame físico geral e dos membros inferiores.',
        'Solicitar e interpretar exames complementares (ECG, Doppler arterial).',
        'Verbalizar a hipótese diagnóstica definitiva, causa e conduta imediata.'
      ],
      patientName: 'Antônio',
      patientAge: '50 anos',
      patientSex: 'Masculino',
      chiefComplaint: 'Dor insuportável na perna esquerda há 2 horas'
    },
    patientScript: {
      personality: 'Muito angustiado com a dor aguda no membro.',
      answers: {
        'dor': 'Começou de repente há 2 horas. É contínua, parece que tá queimando e apertando, nota 10/10.',
        'sensação na perna': 'A perna esquerda tá pálida, gelada e formigando.',
        'trauma': 'Não bati nem machuquei a perna.',
        'antecedentes': 'Tenho pressão alta e coração acelerado/descompassado (Fibrilação Atrial), mas não tava tomando os remédios.'
      }
    },
    physicalExam: {
      vitalSigns: {
        'PA': '160 x 90 mmHg',
        'FC': '110 bpm (irregular)',
        'FR': '20 irpm',
        'SatO2': '96%'
      },
      generalExam: 'Regular estado geral, afebril, acianótico.',
      segmentalExam: {
        'Membro Inferior Esquerdo': 'Pálido, frio ao toque, ausência de pulsos femoral, poplíteo e pedioso. Sensibilidade tátil preservada, força muscular 4/5.',
        'Membro Inferior Direito': 'Sem alterações, pulsos presentes e simétricos.'
      }
    },
    complementaryExams: {
      labs: {
        'Hemograma': 'Normal',
        'CPK': '230 U/L (levemente elevado)',
        'INR': '1.1'
      },
      ecg: 'Ritmo de Fibrilação Atrial com resposta ventricular alta (120 bpm), ausência de ondas P e intervalos R-R irregulares.',
      imaging: {
        'USG Doppler Arterial MIE': 'Ausência de fluxo em artéria femoral superficial, poplítea e tibiais. Compatível com Oclusão Arterial Aguda por Embolia.'
      }
    },
    expectedDiagnosis: 'Oclusão Arterial Aguda de Membro Inferior Esquerdo por Embolia de Origem Cardíaca (Fibrilação Atrial)',
    idealConduct: [
      'Anticoagulação imediata com Heparina não fracionada IV em bolus',
      'Manter membro em declive e proteção térmica (sem aquecimento direto)',
      'Analgesia parenteral',
      'Encaminhamento de urgência para Cirurgia Vascular / Embolectomia'
    ],
    pep: [
      { id: 1, item: 'Apresenta-se e identifica o paciente', inadequado: 0.0, adequado: 0.2, description: 'Apresentação' },
      { id: 2, item: 'Pergunta características da dor (início súbito, intensidade 10, tipo, localização)', inadequado: 0.0, parcial: 0.35, adequado: 0.7, description: 'Anamnese da dor' },
      { id: 3, item: 'Questiona 6 Ps da isquemia (palidez, parestesia, frialdade, dor, alteração motora, ausência de pulso)', inadequado: 0.0, parcial: 0.5, adequado: 1.0, description: 'Anamnese isquêmica' },
      { id: 4, item: 'Investiga antecedentes cardiológicos (FA, palpitações, HAS)', inadequado: 0.0, parcial: 0.5, adequado: 1.0, description: 'Fatores de risco cardioembólicos' },
      { id: 5, item: 'Solicita e interpreta exame de MMII e ECG (identificando FA)', inadequado: 0.0, adequado: 1.0, description: 'Exame físico e ECG' },
      { id: 6, item: 'Solicita USG Doppler arterial de MMII', inadequado: 0.0, adequado: 1.0, description: 'Solicitação de imagem' },
      { id: 7, item: 'Verbaliza diagnóstico: Oclusão Arterial Aguda secundária a Embolia por Fibrilação Atrial', inadequado: 0.0, parcial: 0.5, adequado: 1.5, description: 'Diagnóstico e etiologia' },
      { id: 8, item: 'Indica anticoagulação imediata com Heparina IV', inadequado: 0.0, parcial: 0.5, adequado: 1.5, description: 'Anticoagulação imediata' },
      { id: 9, item: 'Orienta manejo do membro (declive, proteção térmica, analgesia)', inadequado: 0.0, parcial: 0.4, adequado: 0.8, description: 'Proteção do membro' },
      { id: 10, item: 'Indica avaliação urgente com Cirurgião Vascular / Cirurgia de Revascularização/Embolectomia', inadequado: 0.0, adequado: 1.3, description: 'Encaminhamento cirúrgico urgente' }
    ]
  },
  {
    id: 'case-anafilaxia-2025-1',
    code: 'Estação 8 - 2025/1',
    title: 'Criança com Reação Alérgica Aguda após Picada de Abelha',
    specialty: 'Pediatria',
    difficulty: 'Exame Real',
    scenario: {
      location: 'Unidade de Pronto Atendimento (UPA) - Sala de Emergência',
      infrastructure: ['Sala de reanimação', 'Farmácia de emergência', 'UTI Pediátrica'],
      description: 'Menino de 3 anos e 11 meses é trazido pelo avô há 15 minutos após picada de abelha no jardim. Apresenta lesões na pele e dor de cabeça e dificuldade para respirar.',
      tasks: [
        'Escutar o relato da enfermeira e realizar avaliação primária (ABCDE).',
        'Formular o diagnóstico clínico imediato.',
        'Definir a conduta medicamentosa de primeira linha (droga, dose, via de administração).',
        'Definir a conduta de observação/internação pós-estabilização.'
      ],
      patientName: 'Artur (informante: Enfermeira / Avô)',
      patientAge: '3 anos e 11 meses (15 kg)',
      patientSex: 'Masculino',
      chiefComplaint: 'Picada de abelha há 15 min, urticária, vômitos e falta de ar'
    },
    patientScript: {
      personality: 'Enfermeira relata o caso rapidamente pois a criança está taquidispneica.',
      answers: {
        'relato': 'O avô trouxe o menino. Foi picado por abelha no jardim há 15 minutos. Ficou cheio de placas vermelhas, começou a vomitar e está chiando e rouco.'
      }
    },
    physicalExam: {
      vitalSigns: {
        'PA': '100 x 60 mmHg',
        'FC': '120 bpm',
        'FR': '44 irpm',
        'SatO2': '95%',
        'Glasgow': '15'
      },
      generalExam: 'Criança em mau estado geral, prostrada, com edema importante em lábios, pálpebras e orelhas.',
      segmentalExam: {
        'Respiratório': 'Tiragem subdiafragmática e intercostal, estridor laríngeo leve, sibilos disseminados.',
        'Pele': 'Placas urticariformes disseminadas em tronco e membros.'
      }
    },
    complementaryExams: {
      otherPrints: [
        { title: 'Bandeja de Medicações de Emergência', content: 'Ampolas de Adrenalina 1 mg/ml, Noradrenalina, Difenidramina, Metilprednisolona, Salbutamol spray.' }
      ]
    },
    expectedDiagnosis: 'Anafilaxia / Reação Anafilática Aguda (Grave)',
    idealConduct: [
      'Adrenalina (Epinefrina) 1 mg/ml intramuscular no músculo vasto lateral da coxa',
      'Dose correta: 0,01 mg/kg = 0,15 ml (ou 0,15 mg)',
      'Oxigenoterapia e posição de decúbito dorsal com membros elevados',
      'Expansão volêmica se hipotensão e broncodilatador inalatório se broncoespasmo',
      'Corticosteroides e anti-histamínicos apenas como segunda linha',
      'Internação/Observação hospitalar obrigatória por pelo menos 6-12h (risco de reação bifásica)'
    ],
    pep: [
      { id: 1, item: 'Escuta o relato da enfermeira e solicita exame físico/ABCDE', inadequado: 0.0, adequado: 1.0, description: 'Abordagem inicial' },
      { id: 2, item: 'Formula o diagnóstico de Anafilaxia / Reação Anafilática Grave', inadequado: 0.0, adequado: 2.5, description: 'Diagnóstico' },
      { id: 3, item: 'Indica ADRENALINA (Epinefrina) como PRIMEIRA escolha medicamentosa', inadequado: 0.0, adequado: 2.0, description: 'Primeira linha de emergência' },
      { id: 4, item: 'Indica a via INTRAMUSCULAR no vasto lateral da coxa', inadequado: 0.0, adequado: 1.0, description: 'Via de administração' },
      { id: 5, item: 'Indica a dose correta de Adrenalina (0,01 mg/kg = 0,15 mg ou 0,15 mL)', inadequado: 0.0, adequado: 1.5, description: 'Posologia infantil' },
      { id: 6, item: 'NÃO indica corticoide nem anti-histamínico ANTES da Adrenalina', inadequado: 0.0, adequado: 1.0, description: 'Hierarquia terapêutica' },
      { id: 7, item: 'Indica necessidade de observação/internação hospitalar pós-estabilização', inadequado: 0.0, adequado: 1.0, description: 'Observação da reação bifásica' }
    ]
  },
  {
    id: 'case-sindrome-hellp-2024-1',
    code: 'Estação 4 - 2024/1',
    title: 'Gestante de 32 semanas com Epigastralgia e Cefaleia Intensa',
    specialty: 'Ginecologia e Obstetrícia',
    difficulty: 'Exame Real',
    scenario: {
      location: 'Emergência de Maternidade Terciária',
      infrastructure: ['Consultório obstétrico', 'Laboratório', 'Centro obstétrico'],
      description: 'Gestante de 30 anos, primigesta, com 32 semanas e 5 dias, procura a emergência com cefaleia intensa, náuseas, vômitos e dor forte no estômago.',
      tasks: [
        'Realizar anamnese obstétrica e dirigida aos sintomas.',
        'Solicitar exames laboratoriais essenciais para a síndrome hipertensiva.',
        'Formular a hipótese diagnóstica específica e listar fatores de risco.',
        'Prescrever conduta imediata: internação, profilaxia de eclampsia, controle pressórico e corticoide para maturação pulmonar fetal.'
      ],
      patientName: 'Paula',
      patientAge: '30 anos',
      patientSex: 'Feminino',
      chiefComplaint: 'Dor forte no estômago, dor de cabeça e vista embaçada há 1 hora'
    },
    patientScript: {
      personality: 'Muito incomodada com a dor epigástrica e assustada.',
      answers: {
        'sintomas': 'Estou com muita dor na boca do estômago, dor de cabeça forte, náusea e estou vendo uns pontos brilhantes (fotopsia).',
        'remedios': 'Uso Metildopa 2g/dia por pressão alta na gravidez, AAS e cálcio. Hoje tomei paracetamol e omeprazol mas não passou.',
        'pressao': 'Minha pressão costumava ficar 130x80 nas consultas.'
      }
    },
    physicalExam: {
      vitalSigns: {
        'PA': '180 x 120 mmHg',
        'FC': '98 bpm',
        'BCF': '128 bpm',
        'IMC': '35 kg/m²'
      },
      generalExam: 'Consciente, orientada, corada, sem edema agudo. Dor intensa à palpação de epigástrio e hipocôndrio direito (Sinal de Chaussier).',
      segmentalExam: {
        'Obstétrico': 'Altura uterina 28 cm, dinâmica uterina ausente, toque vaginal não realizado/colo fechado.'
      }
    },
    complementaryExams: {
      labs: {
        'Hemoglobina': '9,0 g/dL (esfregaço com esquizócitos)',
        'Plaquetas': '98.000/mm³ (Plaquetopenia < 100.000)',
        'LDH/DHL': '780 U/L (Elevado > 600)',
        'TGO/AST': '172 U/L (Elevado > 70)',
        'TGP/ALT': '158 U/L',
        'Creatinina': '1,2 mg/dL',
        'Ácido Úrico': '6,8 mg/dL',
        'Proteinúria de Fita': '3+/4+'
      }
    },
    expectedDiagnosis: 'Pré-Eclâmpsia Grave complicada com Síndrome HELLP',
    idealConduct: [
      'Internação imediata em UTI/emergência obstétrica',
      'Esquema de Sulfato de Magnésio (Pritchard ou Zuspan) para prevenção de eclampsia',
      'Anti-hipertensivo de ação rápida EV/VO (Nifedipino VO ou Hidralazina EV)',
      'Corticoterapia para maturação pulmonar fetal (Betametasona 12mg IM 2 doses com intervalo de 24h)',
      'Avaliamento do parto após estabilização materna'
    ],
    pep: [
      { id: 1, item: 'Apresenta-se e identifica a paciente', inadequado: 0.0, adequado: 0.4, description: 'Apresentação' },
      { id: 2, item: 'Investiga sintomas de iminência de eclampsia (epigastralgia, cefaleia, alterações visuais)', inadequado: 0.0, parcial: 0.6, adequado: 1.2, description: 'Anamnese de gravidade' },
      { id: 3, item: 'Solicita exames laboratoriais completos (Hemograma/Plaquetas, DHL, TGO/TGP, Creatinina, Urina/Proteinúria)', inadequado: 0.0, adequado: 1.0, description: 'Laboratório HELLP' },
      { id: 4, item: 'Define o diagnóstico de Síndrome HELLP', inadequado: 0.0, parcial: 0.6, adequado: 1.2, description: 'Diagnóstico' },
      { id: 5, item: 'Identifica fatores de risco (HAS crônica, obesidade, primigesta)', inadequado: 0.0, parcial: 0.3, adequado: 0.6, description: 'Fatores de risco' },
      { id: 6, item: 'Indica internação hospitalar imediata', inadequado: 0.0, adequado: 1.0, description: 'Internação' },
      { id: 7, item: 'Prescreve anti-hipertensivo (Nifedipino/Hidralazina) para emergência pressórica', inadequado: 0.0, adequado: 0.8, description: 'Controle de PA' },
      { id: 8, item: 'Prescreve Sulfato de Magnésio para neuroproteção e prevenção de convulsão', inadequado: 0.0, adequado: 1.2, description: 'Sulfato de Magnésio' },
      { id: 9, item: 'Prescreve Corticocultura (Betametasona/Dexametasona) para maturação pulmonar fetal', inadequado: 0.0, adequado: 1.0, description: 'Maturação fetal' }
    ]
  },
  {
    id: 'case-burnout-2023-1',
    code: 'Estação 10 - 2023/1',
    title: 'Professora com Cansaço Intenso e Exaustão Emocional',
    specialty: 'Medicina de Família e Comunidade',
    difficulty: 'Exame Real',
    scenario: {
      location: 'Atenção Primária à Saúde - Unidade Básica de Saúde',
      infrastructure: ['Consultório médico', 'Equipe eMulti/NASF', 'Psicologia'],
      description: 'Mulher de 32 anos, professora da rede pública há 10 anos, consulta por cansaço extremo, desmotivação no trabalho e sensação de esgotamento.',
      tasks: [
        'Acolher a paciente utilizando o Método Clínico Centrado na Pessoa.',
        'Explorar a história ocupacional e a relação dos sintomas com o trabalho.',
        'Descartar ideação suicida / risco iminente de vida.',
        'Estabelecer o diagnóstico de Síndrome de Burnout (Esgotamento Profissional).',
        'Pactuar plano terapêutico, atestado médico, encaminhamento e notificação (CAT/SINAN).'
      ],
      patientName: 'Fernanda',
      patientAge: '32 anos',
      patientSex: 'Feminino',
      chiefComplaint: 'Cansaço sem fim, falta de energia e sensação de incompetência'
    },
    patientScript: {
      personality: 'Apatica, olhar cabisbaixo, desanimada mas colaborativa.',
      answers: {
        'trabalho': 'Sou professora de escola infantil há 10 anos. Desde a pandemia a carga aumentou muito, a nova chefe é super autoritária e me sinto culpada pelas crianças.',
        'sentimentos': 'Sinto exaustão, raiva, não tenho mais paciência com os alunos, me sinto uma fracassada.',
        'pensamentos de morte': 'Estou cansada da vida, mas NÃO penso em me machucar ou me matar. Amo minha filha.',
        'sintomas fisicos': 'Dor no pescoço e tensão na coluna. Não tenho febre nem batedeira no coração.'
      }
    },
    physicalExam: {
      vitalSigns: {
        'PA': '119 x 68 mmHg',
        'FC': '90 bpm',
        'IMC': '26 kg/m²'
      },
      generalExam: 'Bom estado geral, eutrófica, sem alterações físicas focalizadas.'
    },
    complementaryExams: {},
    expectedDiagnosis: 'Síndrome de Burnout / Esgotamento Profissional Relacionado ao Trabalho',
    idealConduct: [
      'Acolhimento empático sem julgamentos ou atitudes paternalistas',
      'Investigação das 3 dimensões de Burnout: exaustão emocional, despersonalização e autodepreciação',
      'Descarte formal de ideação suicida',
      'Orientação sobre direito ao afastamento do trabalho / Atestado médico',
      'Encaminhamento para suporte psicológico / eMulti / CAPS',
      'Emissão da Comunicação de Acidente de Trabalho (CAT/CIAT) e notificação ao SINAN'
    ],
    pep: [
      { id: 1, item: 'Apresenta-se, acolhe a paciente e ouve com atenção', inadequado: 0.0, parcial: 0.25, adequado: 0.5, description: 'Acolhimento' },
      { id: 2, item: 'Investiga a relação do trabalho com os sintomas (jornada, sobrecarga, liderança, assédio)', inadequado: 0.0, adequado: 0.5, description: 'Anamnese ocupacional' },
      { id: 3, item: 'Identifica as características de Burnout (exaustão, despersonalização, autodepreciação)', inadequado: 0.0, parcial: 0.75, adequado: 1.5, description: 'Tríade de Burnout' },
      { id: 4, item: 'Aborda e descarta abertamente ideação suicida / autoextermínio', inadequado: 0.0, adequado: 0.5, description: 'Segurança do paciente' },
      { id: 5, item: 'Verbaliza o diagnóstico de Síndrome de Burnout / Esgotamento Profissional', inadequado: 0.0, parcial: 0.15, adequado: 1.0, description: 'Diagnóstico formal' },
      { id: 6, item: 'Aconselha mudanças no estilo de vida e suporte familiar', inadequado: 0.0, parcial: 0.6, adequado: 1.2, description: 'Estilo de vida' },
      { id: 7, item: 'Orienta suporte psicológico e acompanhamento pela eMulti/NASF/CAPS', inadequado: 0.0, adequado: 1.0, description: 'Suporte multiprofissional' },
      { id: 8, item: 'Informa sobre direito ao atestado/afastamento do trabalho', inadequado: 0.0, adequado: 0.5, description: 'Afastamento' },
      { id: 9, item: 'Informa necessidade de emissão da CAT/CIAT e notificação ao SINAN', inadequado: 0.0, parcial: 0.4, adequado: 0.8, description: 'Vigilância em Saúde do Trabalhador' }
    ]
  },
  {
    id: 'case-corpo-estranho-2023-1',
    code: 'Estação 8 - 2023/1',
    title: 'Criança de 3 Anos com Disfagia e Sialorreia Subita',
    specialty: 'Pediatria',
    difficulty: 'Exame Real',
    scenario: {
      location: 'Atenção Secundária - Urgência Pediátrica',
      infrastructure: ['Setor de radiologia', 'Laboratório', 'Serviço de Endoscopia de referência'],
      description: 'Menino de 3 anos e 8 meses trazido pela mãe por iniciar choro, salivação abundante e recusa alimentar há menos de 2 horas. Irmão diz que ele brincava com brinquedo com luzes.',
      tasks: [
        'Realizar anamnese dirigida em pediatria.',
        'Interpretar exame físico e a radiografia de tórax (PA e perfil).',
        'Comunicar à mãe a gravidade do quadro e diagnóstico.',
        'Definir conduta imediata (Jejum absoluto + Endoscopia de Urgência em < 2h).',
        'Orientar prevenção de acidentes domésticos em pediatria.'
      ],
      patientName: 'Luiz Fernando (Mãe: Ana Maria)',
      patientAge: '3 anos e 8 meses',
      patientSex: 'Masculino',
      chiefComplaint: 'Bando de saliva, choro e não consegue engolir nada há 2h'
    },
    patientScript: {
      personality: 'Mãe angustiada, com medo do filho sufocar.',
      answers: {
        'historia': 'Ele estava brincando no quarto com o irmão. O carrinho de bombeiros que pisca luz quebrou. O irmão disse que ele colocou uma balinha na boca. Logo depois ele começou a chorar e babar sem parar.',
        'alimentacao': 'Não consegue engolir nem a própria saliva, recusa água e comida.'
      }
    },
    physicalExam: {
      vitalSigns: {
        'PA': '88 x 58 mmHg',
        'FC': '110 bpm',
        'FR': '22 irpm',
        'SatO2': '99%'
      },
      generalExam: 'Bom estado geral, porem choroso, com sialorreia abundante contínua. Sem desconforto respiratório grave.',
      segmentalExam: {
        'Oroscopia': 'Gengivas e lábios sem feridas, orofaringe levemente vermelha com acúmulo de saliva.',
        'Respiratório': 'MV presente com roncos de transmissão por acúmulo de secreção.'
      }
    },
    complementaryExams: {
      imaging: {
        'Raio-X de Tórax (PA e Perfil)': 'Imagem radiopaca circular no esfíncter esofagiano superior com sinal do DUPLO HALO / duplo contorno, característica de BACTERIA/PILHA DE BOTÃO retida no esôfago.'
      }
    },
    expectedDiagnosis: 'Ingestão de Corpo Estranho Caux/Corrosivo (Bateria/Pilha de Botão) Impactado no Esôfago Superior',
    idealConduct: [
      'Classificar como EMERGÊNCIA médica extrema devido ao risco de necrose por liquefação e perfuração esofágica',
      'Manter JEJUM ABSOLUTO de água e alimentos',
      'Encaminhamento IMEDIATO para Endoscopia Digestiva Alta (EDA) rígida/flexível para remoção em até 2 horas',
      'Explicar possíveis complicações (perfuração, mediastinite, estenose, fístula aorto-esofágica)',
      'Orientações preventivas sobre brinquedos com baterias de botão e peças pequenas'
    ],
    pep: [
      { id: 1, item: 'Apresenta-se e identifica a mãe e a criança', inadequado: 0.0, adequado: 0.5, description: 'Apresentação' },
      { id: 2, item: 'Anamnese dirigida (início agudo, sialorreia, disfagia, tipo de brinquedo/objeto)', inadequado: 0.0, parcial: 0.4, adequado: 1.0, description: 'Anamnese' },
      { id: 3, item: 'Interpreta a radiografia de tórax identificando corpo estranho em esôfago com sinal do DUPLO HALO / BATERIA', inadequado: 0.0, parcial: 1.75, adequado: 2.5, description: 'Laudo de Raio-X' },
      { id: 4, item: 'Alerta a mãe sobre o risco de perfuração e gravidade imediata', inadequado: 0.0, adequado: 0.5, description: 'Comunicação de risco' },
      { id: 5, item: 'Indica JEJUM ABSOLUTO imediato e justifica', inadequado: 0.0, parcial: 0.25, adequado: 0.5, description: 'Jejum' },
      { id: 6, item: 'Indica Endoscopia Digestiva Alta (EDA) de EMERGÊNCIA em até 2 horas', inadequado: 0.0, parcial: 0.5, adequado: 2.0, description: 'EDA urgente' },
      { id: 7, item: 'Cita pelo menos 3 complicações potenciais (perfuração esofágica, mediastinite, fístula, estenose)', inadequado: 0.0, parcial: 0.75, adequado: 1.5, description: 'Complicações' },
      { id: 8, item: 'Orienta medidas preventivas domésticas para baterias e brinquedos', inadequado: 0.0, parcial: 0.5, adequado: 1.5, description: 'Prevenção de acidentes' }
    ]
  },
  {
    id: 'case-ulcera-perfurada-2025-1',
    code: 'Estação 2 - 2025/1',
    title: 'Paciente com Dor Epigástrica Súbita e Abdome em Tábua',
    specialty: 'Cirurgia Geral',
    difficulty: 'Exame Real',
    scenario: {
      location: 'Atenção Secundária - Pronto-Socorro de UPA',
      infrastructure: ['Setor de radiologia', 'Laboratório', 'Centro cirúrgico'],
      description: 'Homem de 31 anos, educador físico, procura a UPA por dor intensa, contínua e súbita em epigástrio iniciada há 6 horas. Relata uso diário de nimesulida há 3 meses por treinos intensos.',
      tasks: [
        'Realizar anamnese e exame físico abdominal no manequim.',
        'Solicitar exames laboratoriais e radiografia de tórax PA ortostática / rotina de abdome agudo.',
        'Interpretar a radiografia (Pneumoperitônio / Sinal de Jobert).',
        'Formular o diagnóstico definitivo e correlacionar com o uso de AINE.',
        'Indicar analgesia EV e cirurgia de urgência (laparotomia/laparoscopia exploradora).'
      ],
      patientName: 'Rafael',
      patientAge: '31 anos',
      patientSex: 'Masculino',
      chiefComplaint: 'Dor insuportável na barriga que começou de repente há 6 horas'
    },
    patientScript: {
      personality: 'Acamado, posição antálgica, dor aguda intensa.',
      answers: {
        'dor': 'Começou de repente há 6 horas na boca do estômago. É muito forte, contínua, parece uma facada.',
        'remedios': 'Tomo 1 comprimido de Nimesulida toda noite há 3 meses por causa das dores musculares dos treinos de CrossFit.',
        'outros': 'Estou enjoado, mas não vomitei. Não tenho febre.'
      }
    },
    physicalExam: {
      vitalSigns: {
        'PA': '100 x 70 mmHg',
        'FC': '100 bpm',
        'FR': '24 irpm',
        'Temp': '37,8 °C'
      },
      generalExam: 'Regular estado geral, fácies de dor intensa, turgor preservado.',
      segmentalExam: {
        'Abdome': 'Levemente distendido, RHA diminuídos, hipertimpânico difusamente com Sinal de Jobert presente (hipertimpanismo em loja hepática). Abdome tenso, rígido em tábua, com dor intensa à palpação e à descompressão brusca em todos os quadrantes (Blumberg positivo generalizado).'
      }
    },
    complementaryExams: {
      labs: {
        'Hemograma': 'Leucócitos 16.500/mm³ com desvio',
        'PCR': '50 mg/L',
        'Amilase/Lipase': 'Amilase 140 U/L (Normal), Lipase 34 U/L'
      },
      imaging: {
        'Raio-X de Tórax PA Ortostático': 'Presença de ar livre subdiafragmático bilateral (Pneumoperitônio).'
      }
    },
    expectedDiagnosis: 'Abdome Agudo Perfurativo por Úlcera Péptica Perfurada induzida por AINE (Nimesulida)',
    idealConduct: [
      'Jejum absoluto, acesso venoso calibroso e hidratação venosa',
      'Analgesia endovenosa e antibioticoterapia de largo espectro',
      'Avaliação cirúrgica imediata / Laparotomia exploradora de urgência (ulcerorrafia + patch de epiplon)'
    ],
    pep: [
      { id: 1, item: 'Apresenta-se e identifica o paciente', inadequado: 0.0, adequado: 0.2, description: 'Apresentação' },
      { id: 2, item: 'Realiza anamnese detalhada da dor (início súbito, intensidade, uso contínuo de AINE/Nimesulida)', inadequado: 0.0, parcial: 0.4, adequado: 1.6, description: 'Anamnese ocupacional e farmacológica' },
      { id: 3, item: 'Executa exame físico abdominal no manequim respeitando a ordem e identificando peritonite/Jobert', inadequado: 0.0, parcial: 1.0, adequado: 2.0, description: 'Exame físico abdominal' },
      { id: 4, item: 'Solicita hemograma, PCR e amilase/lipase', inadequado: 0.0, parcial: 0.5, adequado: 1.0, description: 'Laboratório' },
      { id: 5, item: 'Solicita e interpreta a Radiografia de Tórax PA Ortostática identificando PNEUMOPERITÔNIO', inadequado: 0.0, parcial: 0.5, adequado: 1.5, description: 'Imagem / Pneumoperitônio' },
      { id: 6, item: 'Define o diagnóstico de Úlcera Péptica Perfurada / Abdome Agudo Perfurativo', inadequado: 0.0, adequado: 1.0, description: 'Diagnóstico' },
      { id: 7, item: 'Correlaciona abertamente o quadro ao uso abusivo/crônico de Nimesulida', inadequado: 0.0, adequado: 1.2, description: 'Etiologia medicamentosa' },
      { id: 8, item: 'Indica analgesia IV e Laparotomia/Laparoscopia Exploradora de Urgência', inadequado: 0.0, parcial: 0.5, adequado: 1.5, description: 'Conduta cirúrgica urgente' }
    ]
  },
  {
    id: 'case-torcao-testicular-2023-1',
    code: 'Estação 7 - 2023/1',
    title: 'Jovem com Dor Testicular Aguda Intensa',
    specialty: 'Cirurgia Geral',
    difficulty: 'Exame Real',
    scenario: {
      location: 'Atenção Secundária - Unidade de Pronto Atendimento',
      infrastructure: ['Setor de ultrassonografia com Doppler', 'Laboratório', 'Centro cirúrgico'],
      description: 'Estudante de 21 anos acorda de madrugada com dor súbita e intensa no saco escrotal direito (nota 8/10), irradiando para região inguinal.',
      tasks: [
        'Realizar anamnese e exame físico escrotal.',
        'Citar pelo menos 3 hipóteses diagnósticas diferenciais para escroto agudo.',
        'Solicitar ultrassonografia com Doppler colorido de bolsa escrotal.',
        'Formular diagnóstico definitivo de Torção Testicular.',
        'Indicar cirurgia de emergência imediata (janela crítica de < 6 horas).'
      ],
      patientName: 'João',
      patientAge: '21 anos',
      patientSex: 'Masculino',
      chiefComplaint: 'Dor súbita e inchaço no testículo direito há 2 horas'
    },
    patientScript: {
      personality: 'Estudante aflito com medo de perder o testículo.',
      answers: {
        'dor': 'Acordei com essa dor horrível há 2 horas. Piora quando ando. Está 8/10.',
        'sintomas': 'Tive enjoo e vontade de vomitar. Não tenho febre, nem dor ao urinar ou secreção.',
        'trauma': 'Não sofri pancada na região.'
      }
    },
    physicalExam: {
      vitalSigns: {
        'PA': '130 x 80 mmHg',
        'FC': '76 bpm',
        'Temp': '36,2 °C'
      },
      generalExam: 'BEG, afebril, corado.',
      segmentalExam: {
        'Bolsa Escrotal': 'Hemibolsa direita hiperemiada, edemaciada. Testículo direito elevado (Sinal de Brunzel) e horizontalizado (Sinal de Angell). Reflexo cremastérico ausente à direita.'
      }
    },
    complementaryExams: {
      imaging: {
        'USG Doppler Escrotal': 'Testículo direito aumentado com ausência total de fluxo sanguíneo ao Doppler e espessamento do cordão espermático. Testículo esquerdo normal.'
      }
    },
    expectedDiagnosis: 'Torção de Cordão Espermático / Torção Testicular Direita (Escroto Agudo)',
    idealConduct: [
      'Encaminhamento cirúrgico imediato para Orquidopexia / Destorção cirúrgica de emergência',
      'Explicar janela crítica de viabilidade testicular (idealmente < 6 horas do início da dor)',
      'Jejum e preparo pré-operatório com analgesia parenteral'
    ],
    pep: [
      { id: 1, item: 'Apresenta-se e identifica o paciente', inadequado: 0.0, adequado: 0.2, description: 'Apresentação' },
      { id: 2, item: 'Investiga características da dor e sintomas associados (enjoo, sintomas urinários, febre)', inadequado: 0.0, parcial: 0.5, adequado: 1.0, description: 'Anamnese do escroto agudo' },
      { id: 3, item: 'Solicita e interpreta o exame físico escrotal (Brunzel, Angell, reflexo cremastérico)', inadequado: 0.0, parcial: 1.0, adequado: 2.0, description: 'Exame físico testicular' },
      { id: 4, item: 'Cita pelo menos 3 hipóteses do escroto agudo (Torção, Orquiepididimite, Torção de apêndice testicular)', inadequado: 0.0, parcial: 1.0, adequado: 1.8, description: 'Diagnósticos diferenciais' },
      { id: 5, item: 'Solicita USG com Doppler colorido de bolsa escrotal', inadequado: 0.0, parcial: 0.65, adequado: 1.3, description: 'Doppler escrotal' },
      { id: 6, item: 'Confirma o diagnóstico definitivo de Torção Testicular', inadequado: 0.0, adequado: 1.0, description: 'Diagnóstico' },
      { id: 7, item: 'Indica cirurgia de emergência IMEDIATA em janela < 6 horas', inadequado: 0.0, parcial: 0.75, adequado: 1.5, description: 'Conduta cirúrgica urgente' }
    ]
  },
  {
    id: 'case-violencia-sexual-2024-2',
    code: 'Estação 9 - 2024/2',
    title: 'Atendimento de Emergência em Violência Sexual',
    specialty: 'Ginecologia e Obstetrícia',
    difficulty: 'Exame Real',
    scenario: {
      location: 'Atenção Secundária - Emergência Ginecológica',
      infrastructure: ['Laboratório de análises', 'Farmácia de emergência', 'Equipe de Psicologia e Segurança'],
      description: 'Mulher de 28 anos procura a emergência ginecológica após sofrer violência sexual há 30 horas no trabalho.',
      tasks: [
        'Acolher com empatia, esclarecer a DISPENSA de Boletim de Ocorrência (BO) para o atendimento médico e orientar que o BO é um direito.',
        'Prescrever contracepção de emergência (Levonorgestrel 1,5mg VO).',
        'Solicitar sorologias (HIV, Sífilis, Hepatites B e C, Teste de Gravidez).',
        'Prescrever profilaxia pós-exposição (PEP) para ISTs não virais (Ceftriaxona + Azitromicina + Penicilina Benzatina) e para HIV (TDF + 3TC + DTG).',
        'Realizar notificação compulsória e encaminhamento para apoio psicológico.'
      ],
      patientName: 'Vanessa',
      patientAge: '28 anos',
      patientSex: 'Feminino',
      chiefComplaint: 'Foi vítima de violência sexual há 30 horas'
    },
    patientScript: {
      personality: 'Muito abalada, com medo, retraída e necessitando acolhimento acolhedor.',
      answers: {
        'fato': 'Fui estuprada há 30 horas no hotel onde trabalho. Não usou camisinha. Não fiz boletim de ocorrência ainda porque tava com medo.',
        'exame': 'Não quero fazer exame físico nem especular agora, estou muito traumatizada.',
        'vacinas': 'Minha carteira de vacina está em dia (tomei Hepatite B e Tétano).'
      }
    },
    physicalExam: {
      vitalSigns: {
        'PA': '120 x 70 mmHg',
        'FC': '88 bpm',
        'Temp': '36,5 °C'
      },
      generalExam: 'Abalada emocionalmente, choro discreto, recusou exame ginecológico invasivo no momento (respeitada autonomia).'
    },
    complementaryExams: {
      labs: {
        'Beta-HCG': '< 0.2 mIU/mL (Negativo)',
        'HIV / VDRL / Anti-HCV / HBsAg': 'Todos Não Reagentes'
      }
    },
    expectedDiagnosis: 'Atendimento Integral à Vítima de Violência Sexual / Agressão Sexual Aguda',
    idealConduct: [
      'Acolhimento humanizado e esclarecimento de que o BO NÃO é obrigatório para atendimento de saúde',
      'Contracepção de emergência imediata: Levonorgestrel 1,5 mg dose única via oral (janela de até 120h)',
      'Profilaxia de ISTs não virais: Ceftriaxona 500mg IM + Azitromicina 1g VO + Penicilina Benzatina 2,4 M UI IM',
      'Profilaxia de HIV (PEP 28 dias): Tenofovir + Lamivudina + Dolutegravir',
      'Acompanhamento com psicologia/serviço social e notificação compulsória no SINAN'
    ],
    pep: [
      { id: 1, item: 'Apresenta-se com empatia e respeita a autonomia da paciente', inadequado: 0.0, adequado: 0.1, description: 'Acolhimento' },
      { id: 2, item: 'Investiga detalhes da agressão (tempo, ejaculação, contracepção)', inadequado: 0.0, parcial: 0.25, adequado: 0.5, description: 'Anamnese' },
      { id: 3, item: 'Esclarece que o B.O. NÃO é necessário para o atendimento e que é um direito dela', inadequado: 0.0, parcial: 0.5, adequado: 1.0, description: 'Esclarecimento legal' },
      { id: 4, item: 'Solicita sorologias (HIV, Sífilis, Hepatites) e teste de gravidez', inadequado: 0.0, parcial: 0.5, adequado: 1.0, description: 'Sorologias' },
      { id: 5, item: 'Prescreve Contracepção de Emergência (Levonorgestrel 1,5mg VO)', inadequado: 0.0, parcial: 0.5, adequado: 1.0, description: 'Pílula do dia seguinte' },
      { id: 6, item: 'Prescreve Profilaxia para ISTs não virais (Ceftriaxona + Azitromicina + Penicilina Benzatina)', inadequado: 0.0, parcial: 0.5, adequado: 1.0, description: 'Profilaxia de ISTs' },
      { id: 7, item: 'Prescreve Profilaxia pós-exposição para HIV (TDF + 3TC + DTG) por 28 dias', inadequado: 0.0, parcial: 0.75, adequado: 1.0, description: 'PEP HIV' },
      { id: 8, item: 'Oferece suporte psicológico, segmento ambulatorial e realiza Notificação no SINAN', inadequado: 0.0, adequado: 1.5, description: 'Encaminhamento e notificação' }
    ]
  },
  {
    id: 'case-osteoporose-2025-1',
    code: 'Estação 5 - 2025/1',
    title: 'Interpretação de Densitometria Óssea e Conduta',
    specialty: 'Medicina de Família e Comunidade',
    difficulty: 'Exame Real',
    scenario: {
      location: 'Atenção Primária à Saúde - Consultório UBS',
      infrastructure: ['Consultório médico'],
      description: 'Mulher de 66 anos comparece à consulta agendada trazendo exame de Densitometria Óssea feito em mutirão de saúde para interpretação.',
      tasks: [
        'Acolher a paciente e investigar fatores de risco para osteoporose.',
        'Interpretar a Densitometria Óssea (T-escore L1-L4 e Colo Femural).',
        'Indicar tratamento medicamentoso de primeira linha (Bifosfonato/Alendronato + Cálcio/Vitamina D).',
        'Solicitar exames laboratoriais de investigação secundária.',
        'Orientar medidas de educação em saúde e prevenção de quedas.'
      ],
      patientName: 'Joana',
      patientAge: '66 anos',
      patientSex: 'Feminino',
      chiefComplaint: 'Quer saber o resultado do exame dos ossos que fez no mutirão'
    },
    patientScript: {
      personality: 'Senhora ativa, sem queixas de dor, curiosa com o resultado.',
      answers: {
        'sintomas': 'Não sinto dor nos ossos. Fraturei o punho direito há 1 ano ao escorregar.',
        'habitos': 'Faço caminhadas de 40 min ao sol. Tomo bastante café, mas não tomo leite nem queijo desde os 50 anos.',
        'menopausa': 'Tive menopausa aos 55 anos. Nunca tomei hormônios.'
      }
    },
    physicalExam: {
      vitalSigns: {
        'PA': '125 x 72 mmHg',
        'FC': '72 bpm',
        'IMC': '30 kg/m² (Estatura 150 cm)'
      },
      generalExam: 'Idosa, branca, em bom estado geral.'
    },
    complementaryExams: {
      otherPrints: [
        {
          title: 'Laudo de Densitometria Óssea (DEXA)',
          content: 'Coluna Lumbar (L1-L4): T-escore -2,6 (Osteoporose). Colo Femural: T-escore -1,3 (Osteopenia).'
        }
      ]
    },
    expectedDiagnosis: 'Osteoporose em Coluna Lombar e Osteopenia em Colo Femural',
    idealConduct: [
      'Prescrição de Bifosfonato oral (Alendronato de Sódio 70mg/semana)',
      'Suplementação de Cálcio e Vitamina D',
      'Exames laboratoriais para afastar causas secundárias (Cálcio sérico, 25-OH-Vitamina D, PTH, Função Renal, TSH)',
      'Medidas de prevenção de quedas (retirar tapetes, iluminação adequada, suporte no banheiro)',
      'Incentivo à ingesta de alimentos ricos em cálcio e atividade física de impacto'
    ],
    pep: [
      { id: 1, item: 'Apresenta-se e identifica a paciente', inadequado: 0.0, adequado: 0.5, description: 'Apresentação' },
      { id: 2, item: 'Investiga menopausa, histórico de fraturas por fragilidade e ingesta alimentar de cálcio', inadequado: 0.0, parcial: 0.5, adequado: 1.0, description: 'Anamnese de fatores de risco' },
      { id: 3, item: 'Interpreta corretamente o laudo: OSTEOPOROSE em coluna lombar (T ≤ -2,5) e OSTEOPENIA em colo do fêmur', inadequado: 0.0, parcial: 0.5, adequado: 1.0, description: 'Interpretação da DEXA' },
      { id: 4, item: 'Cita os fatores de risco da paciente (idosa, sexo feminino, pós-menopausa, fratura prévia de punho, baixa ingesta de cálcio)', inadequado: 0.0, parcial: 0.5, adequado: 1.0, description: 'Fatores de risco' },
      { id: 5, item: 'Indica tratamento medicamentoso com BIFOSFONATO (Alendronato/Risedronato) + Cálcio/Vitamina D', inadequado: 0.0, parcial: 0.5, adequado: 1.0, description: 'Tratamento farmacológico' },
      { id: 6, item: 'Solicita exames laboratoriais (Hemograma, Cálcio, Vitamina D, PTH, Função Renal, TSH)', inadequado: 0.0, parcial: 0.25, adequado: 0.5, description: 'Laboratório complementar' },
      { id: 7, item: 'Orienta prevenção de quedas no domicílio e aumento de ingesta de cálcio', inadequado: 0.0, parcial: 0.5, adequado: 1.0, description: 'Prevenção de quedas e estilo de vida' }
    ]
  }
];
