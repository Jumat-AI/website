// Dipakai bersama oleh formulir (browser) dan functions/api/cfs.ts (server).
export const CFS_CATEGORIES = [
  { value: "LLM", label: "LLM & Prompting" },
  { value: "Agentic AI", label: "Agentic AI & Workflow" },
  { value: "RAG", label: "RAG & Vector Database" },
  { value: "Computer Vision", label: "Computer Vision" },
  { value: "MLOps", label: "MLOps & Deployment" },
  { value: "Research", label: "Research & Papers" },
  { value: "Generative AI", label: "Generative Media & Design" },
];

export const CFS_LIMITS = {
  name: 100,
  email: 254,
  topic: 200,
  summary: 2000,
  profileUrl: 300,
};
