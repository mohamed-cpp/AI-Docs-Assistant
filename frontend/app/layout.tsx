import "./globals.css";
import { ReactQueryProvider } from "@/lib/queryClient";
import type { ReactNode } from "react";

export const metadata = {
  title: "Docs Assistant",
  description: "Internal AI Knowledge Assistant",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-slate-100">
        <ReactQueryProvider>
          <div className="min-h-screen flex flex-col">
            <header className="border-b border-slate-800 py-4 px-6 flex items-center justify-between">
              <h1 className="text-xl font-semibold">
                Docs Assistant
              </h1>
            </header>
            <main className="flex-1 p-6">{children}</main>
          </div>
        </ReactQueryProvider>
      </body>
    </html>
  );
}
