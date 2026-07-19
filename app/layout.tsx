import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ApprenticeOS — Corrections that stay fixed",
  description:
    "Turn expert corrections into permanent evaluations, repair the workflow, and block deployment until every test passes.",
  openGraph: {
    title: "ApprenticeOS",
    description: "Show it once. Correct it once. Deploy it everywhere.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
