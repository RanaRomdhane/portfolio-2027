import type { L } from "../types.ts";

export const profile = {
  name: "Rana Romdhane",
  email: "ranaromdhane1@gmail.com",
  linkedin: "https://linkedin.com/in/rana-romdhane-260b70293",
  github: "https://github.com/RanaRomdhane",
  researchgate: "https://www.researchgate.net/publication/417912615_Beyond_Binary_Emotions_A_Multi-Architecture_Vision-Language_Approach_for_Compound_Facial_Expression_Recognition",
  location: { en: "Monastir, Tunisia", fr: "Monastir, Tunisie" } as L,
  cv: { en: "/cv/Rana_Romdhane_CV_EN.pdf", fr: "/cv/Rana_Romdhane_CV_FR.pdf" } as L,
  languages: [
    { code: "AR", flag: "/flags/tn.webp", name: { en: "Arabic", fr: "Arabe" }, level: { en: "Native", fr: "Langue maternelle" } },
    { code: "EN", flag: "/flags/gb.webp", name: { en: "English", fr: "Anglais" }, level: { en: "Advanced (C1)", fr: "Avancé (C1)" } },
    { code: "FR", flag: "/flags/fr.webp", name: { en: "French", fr: "Français" }, level: { en: "Upper-intermediate (B2)", fr: "Intermédiaire supérieur (B2)" } },
  ],
};

export type Stat = { value: number; decimals: number; prefix?: string; suffix?: string; label: L; color: string };

export const stats: Stat[] = [
  { value: 96.81, decimals: 2, suffix: "%", label: { en: "accuracy reported in my VLM paper", fr: "d'exactitude rapportée dans mon article VLM" }, color: "var(--blush)" },
  { value: 0.997, decimals: 3, prefix: "R² ", label: { en: "transport demand forecasting", fr: "prévision de la demande de transport" }, color: "var(--lilac)" },
  { value: 96, decimals: 0, suffix: "%", label: { en: "answer faithfulness of my RAG assistant", fr: "de fidélité des réponses de mon assistant RAG" }, color: "var(--mint)" },
  { value: 10, decimals: 0, suffix: "K+", label: { en: "tasks prioritised by my BERT model", fr: "tâches priorisées par mon modèle BERT" }, color: "var(--butter)" },
  { value: 65, decimals: 0, prefix: "−", suffix: "%", label: { en: "manual planning time", fr: "de temps de planification manuelle" }, color: "var(--sky)" },
];

export type Experience = {
  id: string;
  role: L;
  company: string;
  place: L;
  period: L;
  label: L;
  pipeline: string[];
  bullets: L[];
  stack: string[];
  logo?: string;
};

export const experience: Experience[] = [
  {
    id: "soretrak",
    role: { en: "AI Engineer Intern · Final-Year Project", fr: "Stagiaire Ingénieure IA · Projet de Fin d'Études" },
    company: "SORETRAK",
    place: { en: "Kairouan, Tunisia", fr: "Kairouan, Tunisie" },
    period: { en: "Feb – Jun 2026", fr: "Févr. – Juin 2026" },
    label: { en: "TransportAI", fr: "TransportAI" },
    pipeline: ["Oracle 11g", "FastAPI", "Random Forest", "RAG · Ollama", "React"],
    bullets: [
      {
        en: "Designed and delivered TransportAI, an intelligent public transport platform: React analytics dashboard, ML prediction engine, assisted planning and breakdown management, all on-premise (FastAPI, Oracle 11g) to keep data confidential.",
        fr: "Conçu et livré TransportAI, plateforme intelligente de transport public : tableau de bord React, moteur de prédiction ML, planification assistée et gestion des pannes, entièrement on-premise (FastAPI, Oracle 11g).",
      },
      {
        en: "Benchmarked Random Forest, XGBoost, Gradient Boosting and Linear Regression; selected Random Forest at R² = 0.997, unlocking under-used company data.",
        fr: "Comparé Random Forest, XGBoost, Gradient Boosting et régression linéaire ; Random Forest retenu avec R² = 0,997, valorisant des données sous-exploitées.",
      },
      {
        en: "Built a multilingual RAG assistant (LangChain, ChromaDB, local LLM via Ollama) reaching 96% answer faithfulness on a 50-question evaluation set.",
        fr: "Développé un assistant RAG multilingue (LangChain, ChromaDB, LLM local via Ollama) atteignant 96 % de fidélité sur 50 questions d'évaluation.",
      },
    ],
    stack: ["React", "FastAPI", "Scikit-learn", "XGBoost", "LangChain", "ChromaDB", "Ollama", "Oracle"],
    logo: "/logos/soretrak.png",
  },
  {
    id: "dabba",
    role: { en: "AI Engineer Intern", fr: "Stagiaire Ingénieure IA" },
    company: "Sté Dabba Dabba",
    place: { en: "Monastir, Tunisia", fr: "Monastir, Tunisie" },
    period: { en: "Jun – Sep 2025", fr: "Juin – Sept. 2025" },
    label: { en: "AI task prioritiser", fr: "Priorisation IA" },
    pipeline: ["Tasks", "BERT", "Priority score", "Calendar API", "Next.js"],
    bullets: [
      {
        en: "Developed a BERT-based NLP model reaching 87% accuracy in prioritising 10,000+ tasks in a React/Next.js app built on the GTD method.",
        fr: "Développé un modèle NLP BERT à 87 % d'exactitude pour prioriser plus de 10 000 tâches dans une application React/Next.js (méthode GTD).",
      },
      {
        en: "Automated scheduling through a calendar API integration, cutting manual planning time by 65%.",
        fr: "Automatisé la planification via une API de calendrier : −65 % de temps de planification manuelle.",
      },
    ],
    stack: ["BERT", "Transformers", "PyTorch", "React", "Next.js"],
    logo: "/logos/dabba-dabba.png",
  },
  {
    id: "maram",
    role: { en: "Data Analytics Intern", fr: "Stagiaire Data Analyst" },
    company: "Maram Company",
    place: { en: "Ksar Hellal, Tunisia", fr: "Ksar Hellal, Tunisie" },
    period: { en: "Jun – Jul 2024", fr: "Juin – Juil. 2024" },
    label: { en: "Finance BI", fr: "BI financière" },
    pipeline: ["ERP data", "Python ETL", "Data model", "Power BI"],
    bullets: [
      {
        en: "Automated financial ETL pipelines with Python and Power BI, reducing processing time by 60%.",
        fr: "Automatisé des pipelines ETL financiers (Python, Power BI) : −60 % de temps de traitement.",
      },
      {
        en: "Built 12+ executive KPI dashboards over 200K+ financial records.",
        fr: "Construit plus de 12 tableaux de bord KPI sur plus de 200 000 enregistrements financiers.",
      },
    ],
    stack: ["Python", "Pandas", "Power BI", "SQL"],
    logo: "/logos/maram.png",
  },
];

export const paper = {
  title: "Beyond Binary Emotions: A Multi-Architecture Vision-Language Approach for Compound Facial Expression Recognition",
  venue: "COC 2026 · International Conference, Senegal",
  pdf: "https://github.com/RanaRomdhane/Vision-LLM-compound-emotions/blob/main/article_and_presentations/Article_VLM_COC2026_CR.pdf",
  code: "https://github.com/RanaRomdhane/Vision-LLM-compound-emotions",
  summary: {
    en: "I benchmarked a CNN, a vision transformer and two vision-language models on RAF-CE (3,618 images, 14 compound classes), fine-tuned BLIP-2 with LoRA, and used Grad-CAM and SHAP to check what the models actually look at on a face.",
    fr: "J'ai comparé un CNN, un vision transformer et deux modèles vision-langage sur RAF-CE (3 618 images, 14 classes composées), affiné BLIP-2 avec LoRA, et utilisé Grad-CAM et SHAP pour vérifier ce que les modèles regardent vraiment sur un visage.",
  } as L,
  results: [
    { model: "ResNet50", acc: 44.55, f1: 29.09 },
    { model: "ViT-Small", acc: 47.63, f1: 30.6 },
    { model: "LLaVA-1.5", acc: 60.73, f1: 44.4 },
    { model: "BLIP-2 + LoRA", acc: 96.81, f1: 97.91 },
  ],
  image: "/projects/vision-llm/paper.webp",
};

export const publications = [
  {
    title: "Unraveling the Web of Network Protocols",
    venue: { en: "Code Spectrum magazine · IEEE Computer Society, ENICarthage · 2024", fr: "Magazine Code Spectrum · IEEE Computer Society, ENICarthage · 2024" } as L,
    url: "https://drive.google.com/file/d/1T4_PXHWv9CACStAXgCF9J4LabtGOhHQX/view",
    sticker: "/stickers/article-protocols.webp",
  },
];

export const education = [
  {
    id: "enicarthage",
    school: { en: "National Engineering School of Carthage (ENICarthage)", fr: "École Nationale d'Ingénieurs de Carthage (ENICarthage)" } as L,
    degree: { en: "Engineering Degree in Computer Science", fr: "Diplôme National d'Ingénieur en Informatique" } as L,
    period: { en: "2023 – 2026", fr: "2023 – 2026" } as L,
    logo: "/logos/enicarthage.png",
  },
  {
    id: "ipeim",
    school: { en: "Preparatory Institute for Engineering Studies of Monastir (IPEIM)", fr: "Institut Préparatoire aux Études d'Ingénieurs de Monastir (IPEIM)" } as L,
    degree: { en: "Preparatory Studies · Physics–Chemistry", fr: "Cycle préparatoire · Physique–Chimie" } as L,
    period: { en: "2021 – 2023", fr: "2021 – 2023" } as L,
    logo: "/logos/ipeim.png",
  },
];

export const certifications = [
  { issuer: "NVIDIA Deep Learning Institute", title: "Generative AI with Diffusion Models", date: "Dec 2025", url: "https://learn.nvidia.com/certificates?id=W55s_cQ1SyC82Kfsmr7YUw", logo: "/logos/nvidia.png" },
  { issuer: "NVIDIA Deep Learning Institute", title: "Fundamentals of Accelerated Data Science", date: "Dec 2025", url: "https://learn.nvidia.com/certificates?id=gMc0DvVuRb6yeAlbOCb3Lg", logo: "/logos/nvidia.png" },
  { issuer: "NVIDIA Deep Learning Institute", title: "Enhancing Data Science Outcomes with Efficient Workflows", date: "Dec 2025", url: "https://learn.nvidia.com/certificates?id=RhaSDLGyR3yTrrfDk1oxhA", logo: "/logos/nvidia.png" },
  { issuer: "IBM SkillsBuild", title: "Artificial Intelligence Fundamentals", date: "Aug 2025", url: "https://www.credly.com/badges/29b7c0ac-77e1-404f-bf1f-d378d48cf115", logo: "/logos/ibm.png" },
];

export const skillPhases: { n: string; title: L; color: string; items: string[] }[] = [
  { n: "01", title: { en: "Code", fr: "Code" }, color: "var(--blush)", items: ["Python", "TypeScript", "JavaScript", "Java", "SQL"] },
  { n: "02", title: { en: "Learn from data", fr: "Apprendre des données" }, color: "var(--lilac)", items: ["PyTorch", "TensorFlow", "Scikit-learn", "XGBoost", "OpenCV", "Pandas", "NumPy"] },
  { n: "03", title: { en: "LLMs & GenAI", fr: "LLM & IA générative" }, color: "var(--mint)", items: ["RAG", "LangChain", "AI agents · MCP", "Transformers", "LoRA", "ChromaDB", "pgvector", "Ollama", "SHAP · Grad-CAM"] },
  { n: "04", title: { en: "Build the product", fr: "Construire le produit" }, color: "var(--butter)", items: ["React", "Next.js", "React Native", "Tailwind", "FastAPI", "Flask", "Streamlit"] },
  { n: "05", title: { en: "Ship & store", fr: "Déployer & stocker" }, color: "var(--sky)", items: ["Docker", "CI/CD", "Linux", "PostgreSQL", "Oracle", "MongoDB", "Redis", "Elasticsearch", "Power BI"] },
];
