import type { Metadata } from "next";
import { QuizProvider } from "@/state/QuizContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "LLM Internals Quiz | ReactApp4",
  description: "A reusable voting widget that quizzes you on how LLMs really work.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {/* QuizProvider must wrap everything that needs global state access */}
        <QuizProvider>{children}</QuizProvider>
      </body>
    </html>
  );
}
