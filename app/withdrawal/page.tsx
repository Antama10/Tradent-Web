import type { Metadata } from "next";
import { WithdrawalForm } from "./withdrawal-form";

export const metadata: Metadata = {
  title: "Rücktritt erklären / Withdraw from contract",
  description: "Rücktritt ohne Anmeldung erklären. Submit a withdrawal declaration without signing in.",
  robots: { index: false, follow: false }, // Legal copy is still awaiting approval.
};

export default async function WithdrawalPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const params = await searchParams;
  return <WithdrawalForm initialLanguage={params.lang === "en" ? "en" : "de"} />;
}
