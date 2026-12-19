import type { Metadata } from "next";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/space-grotesk/latin-500.css";
import "@fontsource/space-grotesk/latin-700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kautilya Manyam | Software & Machine Learning Engineer",
  description: "Georgia Tech computer science student building software for classrooms, race cars, and forecasting research. Experience, selected projects, and SWE résumé.",
  icons: { icon: "/favicon.svg" },
};
export default function Layout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}
