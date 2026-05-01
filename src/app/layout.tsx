import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "KPOS Next",
  description: "Next.js fiscal POS with PostgreSQL, Auth.js, Tailwind, shadcn/ui patterns, and direct local fiscal printer communication."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
