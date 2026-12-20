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
  stack: string[]; tracks: Discipline[]; domain: string; impact: string; bullets: string[]; links?: { label: string; href: string }[];
};
export const projects: Project[] = [
  {
    title: "Snowflake Query Agent", field: "Natural language interfaces",
    description: "Ask a question in English and get a read-only SQL result. The service checks table permissions before execution and caches authorized results. It answered 19 of 20 hand-verified queries correctly.",
    metric: "2,257 → 19.9 ms", measure: "repeat-query latency", stack: ["Python", "FastAPI", "LangGraph", "Redis"], tracks: ["swe", "ml"], domain: "AI / ML",
    impact: "Turns plain-English questions into governed, read-only SQL. Caching only authorized results in Redis cut repeat-query latency 99.1%.",
    bullets: [
      "FastAPI service with a LangGraph workflow: retrieve schema, draft SQL with an LLM, validate it in plain Python, run it on Snowflake, summarize.",
      "SELECT-only validator with a single-statement rule and a table allowlist, so permissions are enforced in code rather than by the model.",
      "Answered 19 of 20 hand-verified queries correctly (95%).",
      "Redis cut repeat-query latency from 2,257 ms to 19.9 ms by caching only authorized results.",
      "12 adversarial scenarios in CI surfaced a real table-allowlist authorization bypass, which I fixed.",
    ],
    links: [{ label: "Source", href: contact.github + "/snowflake-llm-analytics-d110be" }],
  },
  {
    title: "Roots", field: "Speech translation",
    description: "I wanted to have longer conversations with my Telugu-speaking grandparents. At HackGT, I built the streaming backend and test harness for our team’s two-way Telugu–English translator.",
    metric: "~0.5 s", measure: "post-sentence latency on an M4 Mac", stack: ["Python", "PyTorch", "WebSockets", "IndicTrans2"], tracks: ["ml", "swe"], domain: "AI / ML",
    impact: "Live Telugu–English speech translation built at HackGT 13. I built the streaming Python backend and the test harness.",
    bullets: [
      "Python backend with WebSocket streaming, a 3-worker translation pool and in-order playback.",
      "IndicTrans2 on the Mac GPU (PyTorch, MPS) with ElevenLabs voice synthesis, at about 0.5 s post-sentence latency on an M4 Mac.",
      "Local intent classifier: 97% accuracy (64 of 66 project test lines) in 44 ms, about 18x faster than a cloud LLM.",
      "Traced a jump from 0.5 s to 10 s latency to an MLX GPU cache growing to about 2 GB, and capped it at 256 MB to restore 0.5 s.",
    ],
    links: [{ label: "Source", href: contact.github + "/hackgt-13" }, { label: "Demo on Devpost", href: "https://devpost.com/software/weave-09gud3" }],
  },
  {
    title: "NFL DraftKings Data Pipeline", field: "Distributed data processing",
    description: "Our VIP team processed 17.9 million entries across 16 NFL weeks. Distributed feature extraction made it possible to refresh an entire slate of player scores in an hour.",
    metric: "5 h → 1 h", measure: "weekly processing time", stack: ["Kafka", "PySpark", "Python", "pandas"], tracks: ["swe", "ml"], domain: "Data Engineering",
    impact: "Kafka ingestion and PySpark feature pipelines for 17.9M DraftKings entries. Distributed extraction cut weekly processing 80%.",
    bullets: [
      "Lead a six-person Georgia Tech VIP team building Kafka ingestion and PySpark ETL and feature pipelines.",
      "Processes 17.9M DraftKings entries across 16 NFL weeks and scores 700+ players per slate.",
      "Cut weekly processing time 80%, from about 5 hours to 1 hour per slate.",
      "Redesigned the team's risk metric after adversarial test cases, improving volatility detection 30%.",
    ],
  },
  {
    title: "Price-Time Matching Engine", field: "Low-latency systems",
    description: "Built a C++ order book that fills stock orders by price, then arrival time. A lock-free ring buffer separates TCP ingestion from matching. I checked thread safety with 40+ concurrency tests.",
    metric: "185K+ orders/s", measure: "throughput at 8.3 µs p99", stack: ["C++", "TCP", "CMake", "ThreadSanitizer"], tracks: ["swe"], domain: "Systems",
    impact: "A C++ order book that fills orders by price, then arrival time. A lock-free ring buffer keeps TCP ingestion off the matching thread.",
    bullets: [
      "Lock-free single-producer, single-consumer ring buffer between TCP ingestion and the matching thread.",
      "Price-time priority order book in C++, built with CMake and Docker.",
      "Sustained 185K+ orders per second at 8.3 µs p99 latency.",
      "40+ concurrency tests run under ThreadSanitizer.",
    ],
  },
  {
    title: "StayLens", field: "Hybrid search",
    description: "Travelers can ask questions about 12,000 Airbnb reviews across 300 listings and read the reviews behind each answer. I combined keyword and vector rankings and evaluated relevance on 120 queries.",
    metric: "0.52 → 0.68", measure: "search relevance · nDCG@10", stack: ["Java", "Spring Boot", "React", "pgvector"], tracks: ["swe"], domain: "Full-Stack",
    impact: "Search 12,000 Airbnb reviews and read the reviews behind each AI answer. Fusing keyword and vector rankings raised relevance on 120 queries.",
    bullets: [
      "Java and Spring Boot REST API with a React app over 12K reviews across 300 listings, with cited AI answers.",
      "Reciprocal rank fusion of full-text and pgvector ranks raised nDCG@10 from 0.52 to 0.68 on 120 queries.",
      "Held 180 ms p95 latency at 20 concurrent users in Locust load tests.",
    ],
  },
  {
    title: "Dengue Nowcasting", field: "Public health forecasting",
    description: "Official dengue counts in India arrive about two months late. I built the Python data pipelines and Streamlit app for a team model that combines case reports with search and multilingual Wikipedia activity.",
    metric: "Up to 92%", measure: "lower RMSE vs. a seasonal baseline", stack: ["Python", "Streamlit", "pandas"], tracks: ["ml"], domain: "AI / ML",
    impact: "Official dengue counts in India arrive about two months late. I built the pipelines and app for a team model that estimates the present.",
    bullets: [
      "Python ETL over WHO case data, OpenDengue totals, Google Trends and Wikipedia page views in 7 Indian languages.",
      "The team model cut RMSE up to 92% vs. a seasonal baseline with 95% prediction-interval coverage.",
      "Built the Streamlit app and presented the work to county public-health stakeholders.",
    ],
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
