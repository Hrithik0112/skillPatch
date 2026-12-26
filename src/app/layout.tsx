import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SkillPatch — Interactive Debugging Lab",
  description: "Practice debugging with reproducible bugs, request traces, and AI coaching.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
