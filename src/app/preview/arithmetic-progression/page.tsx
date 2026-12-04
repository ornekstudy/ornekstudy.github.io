import type { Metadata } from "next";
import { ProgressionPreview } from "@/components/progression-reader";

export const metadata: Metadata = {
  title: "Арифметическая прогрессия · Предпросмотр урока",
  robots: { index: false, follow: false },
};

export default function ArithmeticProgressionPreviewPage() {
  return <ProgressionPreview />;
}
