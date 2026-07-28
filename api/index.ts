import express from 'express';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
app.use(express.json());

function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing. Configure GEMINI_API_KEY in environment variables.');
  }
  return new GoogleGenAI({ apiKey });
}

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Patient Roleplay Endpoint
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
5. Seja coerente com o quadro clínico e demonstre emoção humana condizente.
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

// Comprehensive Evaluation API Endpoint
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
4. Avalie também as 10 dimensões transversais.
5. Forneça relatório pedagógico em JSON.

Responda ESTRITAMENTE em formato JSON:
{
  "totalScore": number (0 a 100),
  "passed": boolean,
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
    console.error('Error in evaluate:', error);
    res.status(500).json({ error: error?.message || 'Erro ao avaliar a estação.' });
  }
});

// Case Generation API Endpoint
app.post('/api/generate-case', async (req, res) => {
  try {
    const { specialty, difficulty } = req.body;

    const ai = getGenAI();

    const prompt = `Gere uma ESTAÇÃO PRÁTICA INÉDITA do REVALIDA (OSCE médico do Brasil), mantendo rigorosamente o estilo, formato, profundidade técnica e critérios oficiais das provas do INEP.

Especialidade solicitada: ${specialty || 'Aleatória'}
Dificuldade: ${difficulty || 'Exame Real'}

Retorne em formato JSON oficial do Revalida.`;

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
    res.status(500).json({ error: error?.message || 'Falha ao gerar novo caso.' });
  }
});

export default app;
