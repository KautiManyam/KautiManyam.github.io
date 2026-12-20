import type { Metadata, Viewport } from "next";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import "@fontsource/space-grotesk/latin-500.css";
import "@fontsource/space-grotesk/latin-700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kautilya Manyam | Software Engineering & Machine Learning",
  description: "Georgia Tech CS student and AI Engineering Intern at Delta Air Lines (Spring 2027). Low-latency C++, distributed data pipelines, LLM agents and driverless race car telemetry.",
  icons: { icon: "/favicon.svg" },
};
export const viewport: Viewport = { themeColor: "#07080A" };

// Runs before paint: hold the hero for the start-light sequence once per session.
const intro = `try{if(!sessionStorage.getItem("km-lights")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){var d=document.documentElement;d.classList.add("intro");setTimeout(function(){d.classList.remove("intro")},1800)}}catch(e){}`;

export default function Layout({ children }: Readonly<{children: React.ReactNode}>) {
  return <html lang="en" suppressHydrationWarning>
    <head><script dangerouslySetInnerHTML={{ __html: intro }}/></head>
    <body>{children}</body>
  </html>;
}
