import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini AI client
function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing. Configure it in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Patient Roleplay API Endpoint
app.post('/api/chat-patient', async (req, res) => {
  try {
    const { stationCase, history, userMessage } = req.body;

    if (!userMessage) {
      return res.status(400).json({ error: 'Mensagem do médico é obrigatória.' });
    }

    const ai = getGenAI();

    const systemInstruction = `Você é um ATOR/PACIENTE SIMULADO em uma prova prática do REVALIDA (OSCE de Revalidação Médica no Brasil).
Sua atuação deve seguir rigorosamente as regras abaixo:

DADOS DO CASO CLINICO QUE VOCÊ DEVE REPRESENTAR:
- Nome do Paciente: ${stationCase.scenario.patientName}
- Idade e Sexo: ${stationCase.scenario.patientAge}, ${stationCase.scenario.patientSex}
- Queixa Principal: "${stationCase.scenario.chiefComplaint}"
- Personalidade/Comportamento do Ator: ${stationCase.patientScript.personality}
- Banco de Respostas do Caso: ${JSON.stringify(stationCase.patientScript.answers)}

DIRETRIZES ABSOLUTAS DE ATUAÇÃO:
1. Responda SEMPRE em Português do Brasil (pt-BR), em linguagem simples e leiga, exatamente como um paciente real responderia no consultório.
2. Responda APENAS ao que for perguntado pelo médico. Nunca revele espontaneamente dados cruciais que não foram questionados.
3. NUNCA forneça o diagnóstico médico nem sugestões de exames/remédios. Se o médico perguntar "O que você acha que tem?", diga "Não sei doutor(a), vim aqui pra saber de você".
4. Se o médico esquecer de perguntar algo fundamental (como alergias, febre, histórico familiar), NÃO o ajude nem lembre.
5. Seja coerente com o quadro clínico e demarre emoção humana condizente (ansiedade, medo, dor, calma) conforme a gravidade.
6. Mantenha respostas sucintas (1 a 3 frases por interação), realistas e diretas.`;

    const contents = [
      ...history.map((msg: { sender: string; text: string }) => ({
        role: msg.sender === 'doctor' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      })),
      { role: 'user', parts: [{ text: userMessage }] }
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
        topP: 0.9
      }
    });

    res.json({ reply: response.text || 'O paciente permaneceu em silêncio.' });
  } catch (error: any) {
    console.error('Error in chat-patient:', error);
    res.status(500).json({ error: error?.message || 'Falha ao processar resposta do paciente.' });
  }
});

// Comprehensive Evaluation API Endpoint (PEP Scoring)
app.post('/api/evaluate', async (req, res) => {
  try {
    const { stationCase, conversationHistory, requestedPhysical, requestedExams, userNotes, durationSeconds } = req.body;

    const ai = getGenAI();

    const prompt = `Aja como o CHEFE DE ESTAÇÃO E AVALIADOR OFICIAL DO REVALIDA (INEP).
Sua missão é corrigir e atribuir nota ao desempenho do candidato (médico) no atendimento simulado da estação abaixo.

ESTAÇÃO CLÍNICA:
- Título: ${stationCase.title} (${stationCase.code})
- Especialidade: ${stationCase.specialty}
- Dificuldade: ${stationCase.difficulty}
- Cenário/Instruções: ${stationCase.scenario.description}
- Tarefas solicitadas: ${JSON.stringify(stationCase.scenario.tasks)}
- Diagnóstico Esperado: ${stationCase.expectedDiagnosis}
- Conduta Ideal: ${JSON.stringify(stationCase.idealConduct)}

CHECKLIST PEP (PADRÃO ESPERADO DE PROCEDIMENTOS):
${JSON.stringify(stationCase.pep, null, 2)}

DADOS DO DESEMPENHO DO CANDIDATO:
- Tempo gasto: ${Math.floor((durationSeconds || 0) / 60)} min e ${(durationSeconds || 0) % 60} seg (Máximo permitido: 10 minutos)
- Diálogo completo na consulta:
${conversationHistory.map((m: any) => `${m.sender === 'doctor' ? 'MÉDICO' : 'PACIENTE'}: ${m.text}`).join('\n')}
- Exames Físicos Solicitados pelo Médico: ${JSON.stringify(requestedPhysical || [])}
- Exames Complementares Solicitados pelo Médico: ${JSON.stringify(requestedExams || [])}
- Hipóteses e Conduta Verbalizadas/Anotadas pelo Médico: ${userNotes || 'Nenhuma anotação adicional feita'}

INSTRUÇÕES DE AVALIAÇÃO:
1. Avalie CADA um dos itens do checklist PEP.
2. Para cada item, determine o nível alcançado:
   - "Inadequado" (nota zero)
   - "Parcialmente Adequado" (nota parcial se configurada no item)
   - "Adequado" (nota total do item)
3. Some as pontuações e normalize a NOTA FINAL para uma escala de 0 a 100 pontos.
4. Avalie também as 10 dimensões transversais:
   - Comunicação
   - Anamnese
   - Exame físico
   - Hipóteses diagnósticas
   - Solicitação de exames
   - Conduta
   - Orientações
   - Segurança do paciente
   - Organização da consulta
   - Uso do Português do Brasil
5. Forneça um relatório pedagógico detalhado com:
   - O que foi feito corretamente
   - O que foi esquecido/omitido
   - Perguntas que faltaram
   - Exames que deveriam ter sido solicitados
   - Conduta ideal e resposta padrão esperada no Revalida.

Responda ESTRITAMENTE em formato JSON com o seguinte schema:
{
  "totalScore": number (0 a 100),
  "passed": boolean (true se totalScore >= 60),
  "pepResults": [
    {
      "pepId": number,
      "status": "Adequado" | "Parcialmente Adequado" | "Inadequado",
      "scoreAwarded": number,
      "maxScore": number,
      "feedback": string
    }
  ],
  "criteriaChecklist": {
    "comunicacao": boolean,
    "anamnese": boolean,
    "exameFisico": boolean,
    "hipotesesDiagnosticas": boolean,
    "solicitacaoExames": boolean,
    "condutaTerapeutica": boolean,
    "orientacoes": boolean,
    "segurancaEETica": boolean,
    "organizacaoEOrdem": boolean,
    "usoCorretoPortugues": boolean
  },
  "feedback": {
    "whatWasDoneWell": [string],
    "whatWasMissed": [string],
    "missedQuestions": [string],
    "missedExams": [string],
    "idealConductSummary": [string],
    "expectedRevalidaAnswer": string
  }
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2
      }
    });

    const result = JSON.parse(response.text || '{}');
    res.json(result);
  } catch (error: any) {
    console.error('Error in evaluate endpoint:', error);
    res.status(500).json({ error: error?.message || 'Erro ao avaliar a estação.' });
  }
});

// Dynamic AI Case Generator Endpoint
app.post('/api/generate-case', async (req, res) => {
  try {
    const { specialty, difficulty } = req.body;

    const ai = getGenAI();

    const prompt = `Gere uma ESTAÇÃO PRÁTICA INÉDITA do REVALIDA (OSCE médico do Brasil), mantendo rigorosamente o estilo, formato, profundidade técnica e critérios oficiais das provas do INEP (2020 a 2025).

Especialidade solicitada: ${specialty || 'Aleatória (Clínica Médica, Pediatria, Ginecologia e Obstetrícia, Cirurgia Geral ou Medicina de Família)'}
Dificuldade: ${difficulty || 'Exame Real'}

A estação deve ser totalmente inédita, mas baseada nas diretrizes do Ministério da Saúde e PCDTs brasileiros.

Retorne em formato JSON no seguinte formato exatamente:
{
  "id": string (ex: "generated-case-101"),
  "code": string (ex: "Estação Inédita REVALIDA"),
  "title": string,
  "specialty": string (uma das 5 áreas),
  "difficulty": string,
  "scenario": {
    "location": string,
    "infrastructure": [string],
    "description": string,
    "tasks": [string],
    "patientName": string,
    "patientAge": string,
    "patientSex": string,
    "chiefComplaint": string
  },
  "patientScript": {
    "personality": string,
    "answers": {
      "key_topic": string
    }
  },
  "physicalExam": {
    "vitalSigns": {
      "PA": string,
      "FC": string,
      "FR": string,
      "Temp": string,
      "SatO2": string
    },
    "generalExam": string,
    "segmentalExam": {
      "area": string
    }
  },
  "complementaryExams": {
    "labs": { "Exame": "Resultado" },
    "imaging": { "Exame": "Laudo" },
    "ecg": string
  },
  "expectedDiagnosis": string,
  "idealConduct": [string],
  "pep": [
    {
      "id": number,
      "item": string,
      "inadequado": 0,
      "parcial": number,
      "adequado": number,
      "description": string
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.8
      }
    });

    const newCase = JSON.parse(response.text || '{}');
    res.json(newCase);
  } catch (error: any) {
    console.error('Error generating case:', error);
    res.status(500).json({ error: error?.message || 'Falha ao gerar novo caso inédito.' });
  }
});

// Mount Vite middleware for dev or serve dist in production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
