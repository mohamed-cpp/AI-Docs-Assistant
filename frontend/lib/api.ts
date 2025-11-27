import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || "http://208.69.58.11:8000",
});

export default api;

export type Document = {
  id: number;
  name: string;
  num_chunks: number;
  created_at: string;
};

export type AskResponse = {
  answer: string;
  sources: { source?: string; snippet: string }[];
};
