// Keep the target identical to Tradent/src/constants/purchase-information-min.ts.
export const modelWithdrawalForm = {
  href: "https://trignal.app/terms#anhang-muster-widerrufsformular",
  sectionId: "anhang-muster-widerrufsformular",
  // Enable only when the final lawyer-approved appendix has replaced the preview below.
  available: false,
};

const copy = {
  de: {
    title: "Anhang: Muster-Widerrufsformular",
    link: "Muster-Widerrufsformular",
    pending: "Das Muster-Widerrufsformular wird mit den endgültigen Nutzungsbedingungen ergänzt und ist hier noch nicht verfügbar.",
  },
  en: {
    title: "Appendix: Model withdrawal form",
    link: "Model withdrawal form",
    pending: "The model withdrawal form will be added with the final terms and conditions and is not yet available here.",
  },
} as const;

export function ModelWithdrawalFormLink({ language }: { language: "de" | "en" }) {
  const text = copy[language];
  if (modelWithdrawalForm.available) return <p><a href={modelWithdrawalForm.href}>{text.link}</a></p>;
  // Only a local development server may show an unfinished entry, never a deployment.
  if (process.env.NODE_ENV !== "development") return null;
  return <div><span aria-disabled="true">{text.link}</span><p>{text.pending}</p></div>;
}

// Replace this preview with the final appendix, preserving sectionId. No legal text is invented here.
export function ModelWithdrawalAppendix() {
  if (process.env.NODE_ENV !== "development") return null;
  return <section id={modelWithdrawalForm.sectionId}>
    <h2>{copy.de.title}</h2><p>{copy.de.pending}</p>
    <div lang="en"><h3>{copy.en.title}</h3><p>{copy.en.pending}</p></div>
  </section>;
}
