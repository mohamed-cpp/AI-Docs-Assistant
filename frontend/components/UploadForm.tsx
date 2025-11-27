"use client";

import { useState } from "react";
import api from "@/lib/api";
import { useQueryClient } from "@tanstack/react-query";

export default function UploadForm() {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const input = form.elements.namedItem("files") as HTMLInputElement;
    if (!input.files?.length) return;

    const formData = new FormData();
    Array.from(input.files).forEach((file) => formData.append("files", file));

    try {
      setIsUploading(true);
      setError(null);
      await api.post("/api/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      await queryClient.invalidateQueries({ queryKey: ["docs"] });
      form.reset();
    } catch (err: any) {
      setError(err?.response?.data?.detail ?? "Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <form
      onSubmit={handleUpload}
      className="border border-slate-800 rounded-xl p-4 flex flex-col gap-3 bg-slate-900/60"
    >
      <div>
        <label className="block text-sm font-medium mb-1">
          Upload documents (.pdf, .txt)
        </label>
        <input
          name="files"
          type="file"
          multiple
          className="block w-full text-sm text-slate-200"
        />
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
      <button
        type="submit"
        disabled={isUploading}
        className="inline-flex items-center justify-center rounded-lg bg-indigo-500 px-4 py-2 text-sm font-medium hover:bg-indigo-400 disabled:opacity-50"
      >
        {isUploading ? "Uploading..." : "Upload & Process"}
      </button>
    </form>
  );
}
