"use client";

import { useQuery } from "@tanstack/react-query";
import api, { Document } from "@/lib/api";

export default function DocsList() {
  const { data, isLoading, error } = useQuery<Document[]>({
    queryKey: ["docs"],
    queryFn: async () => {
      const res = await api.get("/api/docs");
      return res.data;
    },
  });

  if (isLoading) return <p className="text-sm text-slate-400">Loading docs...</p>;
  if (error) return <p className="text-sm text-red-400">Failed to load docs</p>;
  if (!data || data.length === 0)
    return <p className="text-sm text-slate-400">No documents uploaded yet.</p>;

  return (
    <div className="border border-slate-800 rounded-xl p-4 bg-slate-900/60">
      <h2 className="text-sm font-semibold mb-3">Indexed Documents</h2>
      <div className="space-y-2 max-h-60 overflow-auto">
        {data.map((doc) => (
          <div
            key={doc.id}
            className="flex items-center justify-between text-sm border border-slate-800/70 px-3 py-2 rounded-lg"
          >
            <div>
              <div className="font-medium break-all">{doc.name}</div>
              <div className="text-xs text-slate-400">
                Chunks: {doc.num_chunks} •{" "}
                {new Date(doc.created_at).toLocaleString()}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
