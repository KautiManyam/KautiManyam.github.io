export const contact = {
  email: "kauti.maanyam@gmail.com",
  github: "https://github.com/KautiManyam",
  linkedin: "https://www.linkedin.com/in/kautimanyam/",
  resume: "/resume.pdf",
};

export type Discipline = "swe" | "ml";

export const experience: {
  company: string; role: string; date: string; start: string; end: string | null; planned?: boolean;
  tracks: Discipline[]; href?: string; points: string[];
}[] = [
  {
    company: "Delta Air Lines", role: "Incoming AI Engineering Intern", date: "Jan – Apr 2027", start: "2027-01", end: "2027-04", planned: true, tracks: ["ml", "swe"],
    points: ["AI Engineering Intern on Delta’s Innovation team for spring 2027, with a research focus on LLM agent protocols."],
  },
  {
    company: "LearnerSnapshot", role: "Software Engineering Intern", date: "Jun – Sep 2025", start: "2025-06", end: "2025-09", tracks: ["swe"],
    points: [
      "Built a parent dashboard for a game-based assessment app used by 200+ students across three schools. Families could follow skill scores while students went straight to the games.",
      "Rebuilt the frontend with shared, lazy-loaded React components, cutting duplicate code by 40% and load time by 30%. Shipped six features backed by 45+ Jest tests.",
    ],
  },
  {
    company: "HyTech Racing", href: "https://github.com/hytech-racing/drivebrain", role: "Software Engineer", date: "Aug 2026 – Present", start: "2026-08", end: null, tracks: ["swe"],
    points: [
      "Wrote a multithreaded C++ driver to measure coolant flow on Georgia Tech’s driverless Formula SAE car. Separate capture and processing threads let the CPU sleep between sensor events.",
      "Streamed telemetry with Protocol Buffers and logged it to MCAP so teammates could inspect live signals and replay runs in Foxglove.",
    ],
  },
  {
    company: "Georgia Institute of Technology", role: "Machine Learning Researcher", date: "Jan 2026 – Present", start: "2026-01", end: null, tracks: ["ml"],
    points: [
      "Benchmarked 125 patient-arrival models on 325,000+ out-of-sample forecasts for Children’s Healthcare of Atlanta.",
      "Tested 62 models for Texas electricity price spikes, reaching 0.89 AUC. Backtests of 45 hedging strategies found a 10% day-ahead hedge cut worst-day costs by $123/MW for about 1% more on average.",
    ],
  },
  {
    company: "Sports Valuation & Analytics VIP", role: "Data Engineering & Analytics Team Lead", date: "Dec 2025 – Present", start: "2025-12", end: null, tracks: ["swe", "ml"],
    points: [
      "Lead six Georgia Tech students building a weekly NFL data pipeline to score 700+ players per slate.",
      "Designed a risk score that distinguishes a player beating their projection from falling short. Walked the faculty lead through test cases, and the team adopted the new metric, improving volatility detection by 30%.",
    ],
  },
];

type Project = {
  title: string; field: string; description: string; metric: string; measure: string;
  stack: string[]; tracks: Discipline[]; links?: { label: string; href: string }[];
};
export const projects: Project[] = [
  {
    title: "Snowflake Query Agent", field: "Natural language interfaces",
    description: "Ask a question in English and get a read-only SQL result. The service checks table permissions before execution and caches authorized results. It answered 19 of 20 hand-verified queries correctly.",
    metric: "2,257 → 19.9 ms", measure: "repeat-query latency", stack: ["Python", "FastAPI", "LangGraph", "Redis"], tracks: ["swe", "ml"],
    links: [{ label: "Source", href: contact.github + "/snowflake-llm-analytics-d110be" }],
  },
  {
    title: "Roots", field: "Speech translation",
    description: "I wanted to have longer conversations with my Telugu-speaking grandparents. At HackGT, I built the streaming backend and test harness for our team’s two-way Telugu–English translator.",
    metric: "~0.5 s", measure: "post-sentence latency on an M4 Mac", stack: ["Python", "PyTorch", "WebSockets", "IndicTrans2"], tracks: ["ml", "swe"],
    links: [{ label: "Source", href: contact.github + "/hackgt-13" }, { label: "Demo on Devpost", href: "https://devpost.com/software/weave-09gud3" }],
  },
  {
    title: "NFL DraftKings Data Pipeline", field: "Distributed data processing",
    description: "Our VIP team processed 17.9 million entries across 16 NFL weeks. Distributed feature extraction made it possible to refresh an entire slate of player scores in an hour.",
    metric: "5 h → 1 h", measure: "weekly processing time", stack: ["Kafka", "PySpark", "Python", "pandas"], tracks: ["swe", "ml"],
  },
  {
    title: "Price-Time Matching Engine", field: "Low-latency systems",
    description: "Built a C++ order book that fills stock orders by price, then arrival time. A lock-free ring buffer separates TCP ingestion from matching. I checked thread safety with 40+ concurrency tests.",
    metric: "185K+ orders/s", measure: "throughput at 8.3 µs p99", stack: ["C++", "TCP", "CMake", "ThreadSanitizer"], tracks: ["swe"],
  },
  {
    title: "StayLens", field: "Hybrid search",
    description: "Travelers can ask questions about 12,000 Airbnb reviews across 300 listings and read the reviews behind each answer. I combined keyword and vector rankings and evaluated relevance on 120 queries.",
    metric: "0.52 → 0.68", measure: "search relevance · nDCG@10", stack: ["Java", "Spring Boot", "React", "pgvector"], tracks: ["swe"],
  },
  {
    title: "Dengue Nowcasting", field: "Public health forecasting",
    description: "Official dengue counts in India arrive about two months late. I built the Python data pipelines and Streamlit app for a team model that combines case reports with search and multilingual Wikipedia activity.",
    metric: "Up to 92%", measure: "lower RMSE vs. a seasonal baseline", stack: ["Python", "Streamlit", "pandas"], tracks: ["ml"],
    links: [{ label: "Source", href: contact.github + "/Dengue-Fever-Nowcasting-for-India" }],
  },
];
export const technicalStack = [
  ["Languages", ["Python", "Java", "C++", "TypeScript", "JavaScript", "SQL", "C", "C#", "Bash", "HTML/CSS"]],
  ["ML & AI", ["PyTorch", "scikit-learn", "TensorFlow", "Hugging Face", "LangGraph", "pandas"]],
  ["Web & backend", ["React", "Next.js", "Tailwind CSS", "Node.js", "FastAPI", "Spring Boot", "REST APIs"]],
  ["Cloud & data", ["AWS", "Docker", "Kubernetes", "Kafka", "PySpark", "PostgreSQL", "Redis", "Snowflake"]],
  ["Developer tools", ["Git", "GitHub Actions", "Linux", "CMake", "Jest", "pytest", "JUnit 5", "CI/CD"]],
] as const;

// Principles, in my own words, each tied to a project where it mattered.
export const radio = [
  { quote: "The model drafts, but code decides what runs.", context: "Snowflake Query Agent · permissions enforced outside the LLM" },
  { quote: "Before I trust a result, I try to break it.", context: "ML research · an audit that found 5 silent pipeline bugs" },
  { quote: "Report what you measured, not what sounds good.", context: "Roots · we pitched the measured 18x, not a guess" },
  { quote: "Talk to users early, then ask who it's for.", context: "LearnerSnapshot · split the student and parent views after launch" },
];
