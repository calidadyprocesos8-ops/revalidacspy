# 🎓 Simulador Revalida Prático (OSCE 2026)

Simulador completo e interativo da Prova Prática de Habilidades Clínicas do **REVALIDA (INEP)** com ator/paciente simulado alimentado por Inteligência Artificial (Gemini) e correção automática pelo Checklist de Padrão Esperado de Procedimentos (PEP).

---

## 🚀 Funcionalidades Principais

- **Roleta da Revalidação**: Sorteio animado e imprevisível de estações clínicas.
- **Consultório Virtual com Ator IA**: A IA atua como paciente real, respondendo apenas ao que é perguntado sem dar o diagnóstico.
- **Impressos e Exames Solicitados**: Liberação de exame físico, vitais, laboratório e imagens conforme solicitação médica.
- **Relatório e Correção PEP (INEP)**: Nota de 0 a 100 pontos, checklist dos 10 critérios globais e espelho de resposta ideal.
- **Painel de Inteligência & Estatísticas**: Média geral, tempo médio por estação, tópicos de fragilidade e histórico local.
- **Modo Exame Real**: Cronômetro rígido de 10 minutos, sem opção de trocar estação e avaliação cega.

---

## 📁 Estrutura de Arquivos do Projeto

```text
.
├── api/
│   └── index.ts                 # Handler Serverless para Vercel
├── src/
│   ├── components/
│   │   ├── CaseSelectionModal.tsx    # Modal de busca e filtro de estações
│   │   ├── EvaluationReportModal.tsx # Relatório pedagógico e PEP
│   │   ├── ExamsModal.tsx            # Visualizador de impressos e vitais
│   │   ├── Header.tsx                # Barra superior e navegação
│   │   ├── RouletteModal.tsx         # Roleta animada de casos
│   │   ├── StatsDashboardModal.tsx   # Dashboard de métricas e fragilidades
│   │   └── StationActiveView.tsx     # Interface de atendimento com timer de 10 min
│   ├── data/
│   │   └── revalidaCases.ts          # Banco de estações clínicas oficiais e inéditas
│   ├── utils/
│   │   └── soundEffects.ts           # Sintetizador de áudio Web Audio API
│   ├── App.tsx                       # Componente principal React
│   ├── main.tsx                      # Ponto de entrada do cliente React
│   ├── index.css                     # Estilos globais Tailwind CSS
│   └── types.ts                      # Interfaces TypeScript da aplicação
├── server.ts                     # Servidor Node.js + Express + Vite (Execução Local / Docker)
├── package.json                  # Dependências e scripts de execução
├── vite.config.ts                # Configuração do Vite
├── vercel.json                   # Configuração de implantação na Vercel
├── netlify.toml                  # Configuração de implantação no Netlify
├── .env.example                  # Modelo de variáveis de ambiente
└── README.md                     # Documentação de instalação e uso
```

---

## ⚙️ Requisitos Prévia

- **Node.js** v18.0.0 ou superior
- **npm** ou **yarn** ou **pnpm**
- **Chave de API do Google Gemini** (`GEMINI_API_KEY`) para chamadas de IA do ator e avaliação PEP.

---

## 💻 Instalação e Execução Local

### 1. Clonar o repositório e instalar dependências

```bash
git clone <seu-repositorio>
cd simulador-revalida
npm install
```

### 2. Configurar Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto com base no `.env.example`:

```bash
cp .env.example .env
```

Edite o arquivo `.env` e adicione sua chave do Gemini API:

```env
GEMINI_API_KEY="AIzaSyYourActualGeminiKeyHere"
```

> 🔑 Obtenha sua chave gratuita em: [Google AI Studio](https://aistudio.google.com/app/apikey)

### 3. Iniciar o Servidor de Desenvolvimento Local

```bash
npm run dev
```

Acesse no seu navegador: **`http://localhost:3000`**

---

## 📦 Compilação para Produção (Build)

Para testar o build de produção localmente:

```bash
npm run build
npm start
```

---

## 🌐 Instruções de Implantação Externa

### 1. Implantação na Vercel (Recomendado)

O projeto já contém o arquivo `vercel.json` e o handler serverless em `api/index.ts`.

1. Conecte seu repositório no [Vercel Dashboard](https://vercel.com).
2. Selecione o framework **Vite**.
3. Adicione a variável de ambiente:
   - **`GEMINI_API_KEY`**: Sua chave da API do Gemini.
4. Clique em **Deploy**.

### 2. Implantação no Netlify

O repositório já inclui o `netlify.toml` pré-configurado.

1. Importe o projeto no [Netlify](https://netlify.com).
2. Mantenha os valores padrão de build:
   - **Build Command**: `npm run build`
   - **Publish Directory**: `dist`
3. Em **Site Configuration > Environment Variables**, adicione:
   - **`GEMINI_API_KEY`**: Sua chave do Gemini.
4. Conclua o deploy.

### 3. Implantação no Render / Railway / Cloud Run / Docker

Para plataformas com suporte a servidor Node.js full-stack (Docker / Express):

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
ENV NODE_ENV=production
CMD ["npm", "start"]
```

---

## 📄 Licença e Uso

Este software foi desenvolvido para treinamento acadêmico e preparação de médicos para a revalidação de diplomas de medicina no Brasil (INEP Revalida).
