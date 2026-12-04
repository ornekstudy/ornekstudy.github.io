import type { Metadata } from "next";
import { UntProgressionPractice } from "@/components/unt-progression-practice";

export const metadata: Metadata = { title: "Прогрессии · Практика профильного ЕНТ" };

export default function Page() {
  return <UntProgressionPractice />;
}
