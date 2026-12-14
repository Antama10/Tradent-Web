// Same section as the app's purchase-information-min.ts.
export const modelWithdrawalForm = {
  href: "https://trignal.app/terms#anhang-muster-widerrufsformular",
  sectionId: "anhang-muster-widerrufsformular",
  available: true,
};

const copy = {
  de: {
    title: "Anhang: Muster-Widerrufsformular",
    link: "Muster-Widerrufsformular",
    lines: [
      "(Wenn Sie den Vertrag widerrufen wollen, füllen Sie bitte dieses Formular aus und senden Sie es zurück.)",
      "An: Andreas Kammerhofer, Trignal, Dr.-Karl-Renner-Straße 2 Stg. 9/3, 3363 Hausmening, Österreich, E-Mail: support@trignal.app",
      "Hiermit widerrufe(n) ich/wir (*) den von mir/uns (*) abgeschlossenen Vertrag über die Erbringung der folgenden Dienstleistung: Trignal-Tarif (Standard/Pro)",
      "Bestellt am (*)/erhalten am (*): ____",
      "Name des/der Verbraucher(s): ____",
      "Anschrift bzw. E-Mail-Adresse des Nutzerkontos: ____",
      "Datum: ____",
      "Unterschrift (nur bei Mitteilung auf Papier): ____",
      "(*) Unzutreffendes streichen.",
    ],
  },
  en: {
    title: "Appendix: Model withdrawal form",
    link: "Model withdrawal form",
    lines: [
      "(Complete and return this form only if you wish to withdraw from the contract.)",
      "To: Andreas Kammerhofer, Trignal, Dr.-Karl-Renner-Straße 2 Stg. 9/3, 3363 Hausmening, Austria, e-mail: support@trignal.app",
      "I/We (*) hereby give notice that I/We (*) withdraw from my/our (*) contract for the provision of the following service: Trignal plan (Standard/Pro)",
      "Ordered on (*)/received on (*): ____",
      "Name of consumer(s): ____",
      "Address of consumer(s) or e-mail address of the user account: ____",
      "Date: ____",
      "Signature of consumer(s) (only if this form is notified on paper): ____",
      "(*) Delete as appropriate.",
    ],
  },
} as const;

export function ModelWithdrawalFormLink({ language }: { language: "de" | "en" }) {
  if (!modelWithdrawalForm.available) return null;
  return <p><a href={modelWithdrawalForm.href}>{copy[language].link}</a></p>;
}

export function ModelWithdrawalAppendix() {
  if (!modelWithdrawalForm.available) return null;
  return (
    <section id={modelWithdrawalForm.sectionId}>
      {(["de", "en"] as const).map(language => (
        <div key={language} lang={language}>
          <h2>{copy[language].title}</h2>
          {copy[language].lines.map(line => <p key={line}>{line}</p>)}
        </div>
      ))}
    </section>
  );
}
