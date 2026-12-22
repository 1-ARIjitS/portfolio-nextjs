import logos from "@/lib/logos.json";

export interface Entry {
  title: string;
  period: string;
  description: string;
  more?: string;
  achievements: string[];
  technologies?: string[];
  links?: { label: string; href: string }[];
}

interface Role extends Omit<Entry, "title"> {
  company: string;
  logo: string;
  position: string;
  location: string;
}

interface Project extends Entry {
  type: string;
  award?: string;
}

export const experience: Role[] = [
  {
    company: "Revolut",
    logo: logos.revolut,
    position: "Data Scientist",
    period: "2026 – Present",
    location: "Dubai, UAE",
    description:
      "Working across Revolut's teams, from Card Payments and Revolut Business to LTV and FinCrime, building models, automation and AI agents.",
    achievements: [
      "Card Payments: Created recovery propensity models for deferred authorization payments",
      "Revolut Business: Automated the delivery of critical errors in the ETL pipelines to users, for quick and easy fixes",
      "LTV: Built an agent for health status, failure and delay analysis of the LTV DAGs",
      "FinCrime: Developed a voice chatbot for fraud detection and account protection for Revolut Business customers",
    ],
  },
  {
    company: "Capital Fund Management (CFM)",
    logo: logos.cfm,
    position: "Data Scientist",
    period: "March 2025 – February 2026",
    location: "Paris, Ile de France, France",
    links: [{ label: "Project Link", href: "https://drive.google.com/drive/folders/1mUPAEHbxKvdkxgp87eiV67TQ2tfahEme?usp=drive_link" }],
    description:
      "Building a multi-agent system to fix alerts in the data equity referential pipeline of CFM which is an essential part of the intraday trading workflows.",
    technologies: [
      "Python",
      "OracleDB",
      "LangChain",
      "LangGraph",
      "Google ADK",
      "FastAPI",
      "Streamlit",
    ],
    achievements: [
      "Built a multi-agent system to auto resolve data pipeline alerts for the Data Referential Equity team (Paper Published at AAMAS 2026)",
      "Engineered an ensemble RAG pipeline (Graph RAG, RAPTOR, hybrid search, reranking, Agentic RAG)",
      "Created autonomous coding agents using ReWOO, LLMCompiler, and LATS planners",
      "Implemented an agentic swarm orchestration with dynamic handoffs between agents",
      "Achieved 97% RAG accuracy and 94% agent performance on production CFM alerts",
      "Reduced mean time to resolution from 60 min to 2 min (fast) / 5 min (normal), cutting handling time by 92%",
    ],
  },
  {
    company: "MobilityDB",
    logo: logos.mobilitydb,
    position: "Open Source Developer",
    period: "July – September 2024",
    location: "Brussels, Belgium",
    links: [{ label: "Project Link", href: "https://github.com/MobilityDB/JMEOS" }],
    description:
      "Improved JMEOS, Java binding for the MEOS spatiotemporal library, contributing significantly to the open-source geospatial database ecosystem.",
    technologies: ["C", "Java", "FFI", "CI/CD", "GitHub Actions", "Python"],
    achievements: [
      "Contributed 30K+ lines of code to JMEOS and MobilityDB repositories",
      "Boosted testing coverage by 70% using JUnit for MEOS data types",
      "Automated documentation deployment using GitHub Pages, streamlining API visibility for 500+ users",
      "Built CI/CD pipelines with GitHub Actions, cutting build and integration times by 30%",
    ],
  },
  {
    company: "Health Technologies Lab (HTL), IBME, University of New Brunswick (UNB)",
    logo: logos.unb,
    position: "Deep Learning Researcher",
    period: "May – October 2023",
    location: "Fredericton, Canada",
    links: [{ label: "Project Link", href: "https://www.swaggermagazine.com/technology/university-of-new-brunswick-team-is-developing-a-first-of-its-kind-security-system-that-uses-footsteps-to-verify-people-are-who-they-say-they-are/" }],
    description:
      "Worked on Translating Foot Pressure Maps to 3D Human Poses, developing innovative biometric identification systems using advanced machine learning techniques.",
    technologies: [
      "PyTorch",
      "Python",
      "Mediapipe",
      "TensorFlow",
      "Keras",
      "OpenCV",
      "MATLAB",
    ],
    achievements: [
      "Captured foot pressure maps using 100Hz tiles; mapped to 3D poses with 33 keypoints",
      "Used video from 8 cameras as supervision; developed Encoder-Decoder, CRNN, and CNN+LSTM models",
      "Evaluated models using MPJPE and MSE, enabling non-invasive person identification with 95% accuracy",
      "Pioneered novel approach to biometric authentication using gait analysis",
    ],
  },
];

export const projects: Project[] = [
  {
    title: "OASIS OS",
    period: "2024",
    description:
      "Intelligent Workflow Automation Platform that transforms workspaces with AI-powered automation.",
    more:
      "Teach OASIS OS your workflows once, and watch it handle repetitive tasks forever. Features teach mode recording, cross-platform GUI automation, and modern web interface.",
    technologies: [
      "Python",
      "Next.js",
      "FastAPI",
      "GPT-4.1",
      "Groq",
      "Ollama",
      "whisper",
      "TypeScript",
      "LangGraph",
      "LangChain",
    ],
    achievements: [
      "Teach Mode: Record workflows with mouse/keyboard tracking and voice commands",
      "Cross-platform GUI automation (Windows, macOS, Linux) with visual debugging",
      "Extensible architecture with FastAPI backend and multiple AI model support",
      "Smart automation with workflow execution via simple commands",
      "Voice command integration with speech-to-text",
    ],
    links: [{ label: "GitHub", href: "https://github.com/1-ARIjitS/Oasis-OS" }],
    type: "Personal Project",
  },
  {
    title: "RevPoints+",
    period: "2025",
    award: "Winner at MLH HackUPC 2025",
    description:
      "AI-powered personalized point redemption system for Revolut users.",
    more:
      "Analyzes transaction history to proactively recommend partner vendors where users can spend points, while helping small businesses gain visibility through automated marketing campaigns using multimodal AI.",
    technologies: [
      "Python",
      "Streamlit",
      "Redis",
      "LangGraph",
      "LangChain",
      "Gemini-2.5-Pro",
      "Perplexity API",
    ],
    achievements: [
      "End-to-end AI automation: Brochure upload to live campaign in under 2 minutes",
      "Real-time personalized feed updates using Redis Streams with <200ms latency",
      "Human-in-the-loop campaign refinement system for vendor control",
      "Automated vendor recruitment using Perplexity API for business enrichment",
      "Transaction-based user profiling with dynamic recommendation scoring",
      "Pub/Sub notification system for timely, targeted promotions",
    ],
    links: [{ label: "Demo", href: "https://devpost.com/software/revpoints" }, { label: "Consumer", href: "https://revpoints-plus-consumer.streamlit.app" }, { label: "Vendor", href: "https://revpoints-plus-vendor.streamlit.app" }],
    type: "Hackathon",
  },
  {
    title: "Splat Space Diffusion",
    period: "September 2024 – Present",
    description:
      "Advanced image generation project using Diffusion Models and 2D Gaussian Splatting.",
    more:
      "Training diffusion models on Gaussian representations in splat space instead of pixel or embedding space for enhanced image generation quality.",
    technologies: ["Python", "OpenCV", "PyTorch"],
    achievements: [
      "Novel approach to diffusion model training in splat space",
      "Enhanced image generation quality through Gaussian representations",
      "Innovative combination of diffusion models and Gaussian splatting",
    ],
    links: [{ label: "Demo", href: "https://drive.google.com/drive/folders/14F9iQK45AnOSNxvXk0qpHpVjC22lR4ks?usp=sharing" }],
    type: "Research",
  },
  {
    title: "MediReels",
    period: "October 2024",
    description:
      "Mistral X Alan Hackathon project - A platform for generating engaging short videos on medical topics.",
    more:
      "Reduces content creation time from several days of research, creation, and editing to under 10 minutes.",
    technologies: [
      "Python",
      "Mistral-large",
      "GCP",
      "HuggingFace",
      "Streamlit",
      "FastAPI",
      "Edge-tts",
      "Langchain",
      "Moviepy",
      "FLUX.1-dev",
      "Tavily",
      "Asyncio",
      "Pydub",
    ],
    achievements: [
      "Reduced content creation time by 99% (days to minutes)",
      "Automated medical video generation pipeline",
    ],
    links: [{ label: "GitHub", href: "https://github.com/1-ARIjitS/MediReels" }],
    type: "Hackathon",
  },
  {
    title: "SpicyBytes",
    period: "February – July 2024",
    description:
      "Comprehensive platform aimed at reducing food waste for 200K+ students in Barcelona.",
    more:
      "Scraped 1M+ product listings from 15K+ stores across 60+ postal codes. Pitched as a startup at UPC.",
    technologies: [
      "Python",
      "Scikit-learn",
      "Selenium",
      "pySpark",
      "MLflow",
      "Streamlit",
      "BigQuery",
      "Minio",
      "GCS",
      "Airflow",
      "Neo4J",
      "GraphDB",
      "Looker Studio",
      "Llama",
      "Langchain",
      "Gemini",
    ],
    achievements: [
      "Scraped 1M+ product listings from 15K+ stores across 60+ postal codes",
      "Integrated multilingual OCR using Gemini-1.5-pro for inventory automation",
      "Forecasted sales trends using Facebook Prophet and implemented dynamic pricing",
      "Integrated Llama-based food recommendation engine and BERT sentiment analysis",
      "Pitched as startup at UPC for 200K+ students",
    ],
    links: [{ label: "GitHub", href: "https://github.com/1-ARIjitS/SpicyBytes" }],
    type: "Startup",
  },
  {
    title: "Klìnic",
    period: "May 2024",
    award: "1st place at MLH HackUPC 2024",
    description:
      "Platform to assist clinicians and researchers in navigating the landscape of previous clinical trials using knowledge graphs and RAG architecture.",
    technologies: [
      "Python",
      "LLM",
      "GPT-4",
      "LangChain",
      "InterSystems IRIS Vector Search",
      "RAG",
      "Streamlit",
    ],
    achievements: [
      "Created knowledge graph with 500K+ entries from NIH MedGen and clinical trials",
      "Used KG embeddings in RAG to enhance query accuracy and reduce hallucinations",
      "Stored KG in IRIS vector DB with similarity-based disease matching",
      "Retrieved clinical trial info via API with GPT-4 summarization",
    ],
    links: [{ label: "Demo", href: "https://devpost.com/software/x-grmvsx" }],
    type: "Hackathon",
  },
];
