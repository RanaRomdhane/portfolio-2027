import type { L } from "../types.ts";

export type Category = "ai" | "web" | "mobile" | "data" | "systems";

export const categories: { id: Category; label: L }[] = [
  { id: "ai", label: { en: "AI / ML", fr: "IA / ML" } },
  { id: "web", label: { en: "Web", fr: "Web" } },
  { id: "mobile", label: { en: "Mobile", fr: "Mobile" } },
  { id: "data", label: { en: "Data", fr: "Data" } },
  { id: "systems", label: { en: "Systems", fr: "Systèmes" } },
];

export type CaseStudy = {
  id: string;
  title: string;
  tagline: L;
  problem: L;
  built: L[];
  metrics: { value: string; label: L }[];
  stack: string[];
  repo?: string; // "owner/name" when public
  demo?: string;
  private?: boolean;
  /** Paths under /public. The first one is the cover. Missing files show a placeholder that says which screenshot goes there. */
  gallery: { src: string; caption: L; fit?: "contain" }[];
  accent: string;
};

export const caseStudies: CaseStudy[] = [
  {
    id: "transportai",
    title: "TransportAI",
    tagline: {
      en: "An intelligent public transport platform for SORETRAK, running fully on-premise.",
      fr: "Une plateforme intelligente de transport public pour SORETRAK, entièrement on-premise.",
    },
    problem: {
      en: "Years of operational data sat in an Oracle database that nobody could really query. Planners worked from habit, and breakdowns were tracked by hand.",
      fr: "Des années de données opérationnelles dormaient dans une base Oracle difficile à exploiter. La planification se faisait à l'habitude et les pannes étaient suivies à la main.",
    },
    built: [
      { en: "An ML forecasting engine (Random Forest, R² = 0.997) after benchmarking four regressors.", fr: "Un moteur de prévision ML (Random Forest, R² = 0,997) après comparaison de quatre régresseurs." },
      { en: "A React analytics dashboard, assisted planning and breakdown management.", fr: "Un tableau de bord React, la planification assistée et la gestion des pannes." },
      { en: "A multilingual RAG assistant over a local LLM (Ollama), 96% faithful on 50 test questions.", fr: "Un assistant RAG multilingue sur un LLM local (Ollama), fidèle à 96 % sur 50 questions." },
    ],
    metrics: [
      { value: "0.997", label: { en: "R² forecasting", fr: "R² prévision" } },
      { value: "96%", label: { en: "RAG faithfulness", fr: "fidélité RAG" } },
      { value: "100%", label: { en: "on-premise", fr: "on-premise" } },
    ],
    stack: ["React", "FastAPI", "Oracle 11g", "Scikit-learn", "LangChain", "ChromaDB", "Ollama"],
    private: true,
    gallery: [
      { src: "/projects/transportai/dashboard.webp", caption: { en: "Analytics dashboard", fr: "Tableau de bord analytique" } },
      { src: "/projects/transportai/prediction.webp", caption: { en: "Demand prediction", fr: "Prédiction de la demande" } },
      { src: "/projects/transportai/assistant.webp", caption: { en: "RAG assistant", fr: "Assistant RAG" } },
      { src: "/projects/transportai/breakdowns.webp", caption: { en: "Breakdown management", fr: "Gestion des pannes" } },
    ],
    accent: "var(--lilac)",
  },
  {
    id: "jobpilot",
    title: "JobPilot",
    tagline: {
      en: "A local-first, LLM-powered agentic copilot for the job search.",
      fr: "Un copilote de recherche d'emploi à base d'agents LLM, local-first.",
    },
    problem: {
      en: "Job hunting means hundreds of emails, scattered applications and a CV rewritten for every offer.",
      fr: "Chercher un emploi, c'est des centaines d'e-mails, des candidatures éparpillées et un CV réécrit pour chaque offre.",
    },
    built: [
      { en: "AI agents (OpenAI Agents SDK + a custom Gmail MCP server) that triage recruiting emails and track applications.", fr: "Des agents IA (OpenAI Agents SDK + serveur MCP Gmail) qui trient les e-mails de recrutement et suivent les candidatures." },
      { en: "ATS scoring and LaTeX CV + cover letter tailoring, with human approval before anything is sent.", fr: "Score ATS et adaptation du CV LaTeX et de la lettre, avec validation humaine avant tout envoi." },
      { en: "Semantic job matching with local multilingual embeddings and pgvector, plus evaluated prompt-injection defences.", fr: "Matching sémantique par embeddings multilingues locaux et pgvector, et défenses contre l'injection de prompt évaluées." },
    ],
    metrics: [
      { value: "MCP", label: { en: "custom Gmail server", fr: "serveur Gmail maison" } },
      { value: "pgvector", label: { en: "semantic matching", fr: "matching sémantique" } },
      { value: "CI/CD", label: { en: "Docker + Actions", fr: "Docker + Actions" } },
    ],
    stack: ["OpenAI Agents SDK", "MCP", "FastAPI", "Next.js 15", "pgvector", "Redis", "Docker"],
    repo: "RanaRomdhane/jobpilot",
    gallery: [
      { src: "/projects/jobpilot/dashboard.webp", caption: { en: "Overview: pipeline and next steps", fr: "Vue d'ensemble : pipeline et prochaines étapes" } },
      { src: "/projects/jobpilot/inbox.webp", caption: { en: "Inbox triage of recruiting emails", fr: "Tri des e-mails de recrutement" } },
      { src: "/projects/jobpilot/resume-ats.webp", caption: { en: "ATS score for a CV", fr: "Score ATS du CV" } },
      { src: "/projects/jobpilot/tailor.webp", caption: { en: "LaTeX CV tailored to an offer", fr: "CV LaTeX adapté à une offre" } },
      { src: "/projects/jobpilot/jobs.webp", caption: { en: "Semantic job matching", fr: "Matching sémantique des offres" } },
      { src: "/projects/jobpilot/app-track.webp", caption: { en: "Application tracker", fr: "Suivi des candidatures" } },
    ],
    accent: "var(--mint)",
  },
  {
    id: "ids",
    title: "Intelligent IDS",
    tagline: {
      en: "A machine-learning network intrusion detection system with live monitoring.",
      fr: "Un système de détection d'intrusions réseau basé sur le ML, avec supervision temps réel.",
    },
    problem: {
      en: "Signature-based tools miss new attacks and drown analysts in noise.",
      fr: "Les outils à signatures ratent les nouvelles attaques et noient les analystes sous le bruit.",
    },
    built: [
      { en: "Multi-model detection (Random Forest, SVM, neural networks) of 8 attack families: DoS/DDoS, brute force, SQL injection, botnets…", fr: "Détection multi-modèles (Random Forest, SVM, réseaux de neurones) de 8 familles d'attaques : DoS/DDoS, force brute, injection SQL, botnets…" },
      { en: "Real-time WebSocket monitoring with severity-based alerts.", fr: "Supervision temps réel par WebSocket avec alertes par gravité." },
      { en: "SIEM integration through the ELK stack.", fr: "Intégration SIEM via la stack ELK." },
    ],
    metrics: [
      { value: "8", label: { en: "attack families", fr: "familles d'attaques" } },
      { value: "3", label: { en: "model families", fr: "familles de modèles" } },
      { value: "ELK", label: { en: "SIEM ready", fr: "prêt pour SIEM" } },
    ],
    stack: ["Scikit-learn", "TensorFlow", "WebSocket", "Elasticsearch", "Kibana", "Python"],
    repo: "RanaRomdhane/intelligent-ids",
    gallery: [
      { src: "/projects/ids/resultat.webp", caption: { en: "Model comparison: Random Forest, SVM, neural network", fr: "Comparaison des modèles : Random Forest, SVM, réseau de neurones" }, fit: "contain" },
      { src: "/projects/ids/monitoring.webp", caption: { en: "Live monitoring (interface mock-up)", fr: "Supervision en direct (maquette d'interface)" } },
      { src: "/projects/ids/alerts.webp", caption: { en: "Severity alerts (interface mock-up)", fr: "Alertes par gravité (maquette d'interface)" } },
      { src: "/projects/ids/kibana.webp", caption: { en: "Kibana view (interface mock-up)", fr: "Vue Kibana (maquette d'interface)" } },
    ],
    accent: "var(--butter)",
  },
];

export type MiniProject = {
  id: string;
  title: string;
  desc: L;
  repo?: string;
  url?: string;
  cats: Category[];
  image?: string;
  tags: string[];
};

export const miniProjects: MiniProject[] = [
  {
    id: "smart-city",
    title: "Smart City Platform",
    desc: {
      en: "A Gemini 2.0 Flash assistant that plans your day from live city data, served by REST, SOAP, gRPC and GraphQL microservices behind an API gateway.",
      fr: "Un assistant Gemini 2.0 Flash qui planifie votre journée à partir des données de la ville, alimenté par des microservices REST, SOAP, gRPC et GraphQL derrière une API Gateway.",
    },
    repo: "RanaRomdhane/smart-city-platform",
    cats: ["ai", "web"],
    image: "/projects/smart-city.webp",
    tags: ["Gemini", "LLM assistant", "gRPC", "GraphQL", "Docker"],
  },
  {
    id: "anytech",
    title: "AnyTech AI Social Commerce",
    desc: {
      en: "Turns WhatsApp conversations into grounded product answers and confirmed orders. A Groq reply composer answers from the catalogue only, so the AI can never invent prices, stock or tracking.",
      fr: "Transforme les conversations WhatsApp en réponses produit fiables et en commandes confirmées. Un compositeur de réponses Groq s'appuie uniquement sur le catalogue : l'IA ne peut inventer ni prix, ni stock, ni suivi.",
    },
    repo: "RanaRomdhane/anytech",
    cats: ["ai", "web"],
    image: "/projects/anytech.webp",
    tags: ["Groq", "Grounded LLM", "FastAPI", "Angular", "PostgreSQL RLS"],
  },
  {
    id: "task-prioritizer",
    title: "AI Task Prioritizer",
    desc: {
      en: "A BERT model that ranks 10,000+ tasks at 87% accuracy and schedules them through a calendar API, built during my Dabba Dabba internship. Company code, so no public repo.",
      fr: "Un modèle BERT qui priorise plus de 10 000 tâches à 87 % d'exactitude et les planifie via une API de calendrier, réalisé pendant mon stage chez Dabba Dabba. Code d'entreprise, pas de dépôt public.",
    },
    cats: ["ai"],
    image: "/projects/task-prioritizer.webp",
    tags: ["BERT", "NLP", "Transformers", "Next.js"],
  },
];
