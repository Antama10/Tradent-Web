import { OperatorDetails } from "../content/operator";
export const metadata = { title: "Impressum" };
export default function ImprintPage() {
  return <article className="legal-page"><h1>Impressum</h1><p>Angaben zum Anbieter von Trignal:</p><OperatorDetails /></article>;
}
