import { experience, projects } from "../app/profile";

export type Detail = { kind: "experience" | "project"; index: number };
export type Category = "AI & Agents" | "Low-Latency Systems" | "Data Pipelines";
type Rarity = "Common" | "Rare" | "Epic" | "Legendary";

export const categories = ["All Deck", "AI & Agents", "Low-Latency Systems", "Data Pipelines"] as const;

// Editorial complexity ratings for the portfolio's deck mechanic.
const projectMeta: { category: Category; cost: number; rarity: Rarity; architecture: string }[] = [
  { category: "AI & Agents", cost: 5, rarity: "Legendary", architecture: "Natural-language query → schema retrieval → SQL generation → permission validation → Snowflake execution → authorized Redis cache." },
  { category: "AI & Agents", cost: 4, rarity: "Epic", architecture: "WebSocket audio streaming → speech recognition → IndicTrans2 translation → voice synthesis." },
  { category: "Data Pipelines", cost: 4, rarity: "Epic", architecture: "Kafka ingestion → distributed PySpark feature extraction → weekly player scoring and risk analysis." },
  { category: "Low-Latency Systems", cost: 5, rarity: "Legendary", architecture: "TCP order ingestion → lock-free ring buffer → price-time priority order book. ThreadSanitizer checks concurrent execution." },
  { category: "AI & Agents", cost: 3, rarity: "Rare", architecture: "Spring Boot API → PostgreSQL full-text and pgvector search → fused rankings → cited answers in React." },
  { category: "Data Pipelines", cost: 3, rarity: "Rare", architecture: "Case reports, online search activity, and multilingual Wikipedia signals → Python data pipeline → forecasting model → Streamlit." },
];

export const roleHighlights = [
  { metric: "Incoming", measure: "Innovation team", name: "Delta Air Lines" },
  { metric: "200+ students", measure: "30% lower load time", name: "LearnerSnapshot" },
  { metric: "C++ telemetry", measure: "Driverless Formula SAE", name: "HyTech Racing" },
  { metric: "325K+ forecasts", measure: "125 models benchmarked", name: "GT ML Research" },
  { metric: "6-person team", measure: "30% better volatility detection", name: "Sports Analytics VIP" },
];

export const battleCards = [
  ...projects.map((project, index) => ({
    ...project, ...projectMeta[index], detail: { kind: "project", index } as Detail,
  })),
  {
    title: experience[2].company, field: experience[2].role, metric: roleHighlights[2].metric,
    measure: roleHighlights[2].measure, stack: ["C++", "Protobuf", "MCAP"],
    category: "Low-Latency Systems" as Category, cost: 4, rarity: "Rare" as Rarity,
    architecture: "Coolant flow sensor → capture thread → synchronized queue → processing thread → MCAP / Foxglove telemetry.",
    detail: { kind: "experience", index: 2 } as Detail,
  },
  {
    title: roleHighlights[3].name, field: experience[3].role, metric: roleHighlights[3].metric,
    measure: roleHighlights[3].measure, stack: ["Python", "PyTorch", "scikit-learn"],
    category: "Data Pipelines" as Category, cost: 4, rarity: "Common" as Rarity,
    architecture: "Python forecasting pipelines → rolling-origin evaluation → comparisons across forecasting methods and time horizons.",
    detail: { kind: "experience", index: 3 } as Detail,
  },
];

export const road = [1, 4, 3, 2, 0];
