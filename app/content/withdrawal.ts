export type WithdrawalLanguage = "de" | "en";

// Neutral introduction; approved legal texts can be added here later.
export const withdrawalLegalContent = {
  de: { notice: "Hier kannst du den Rücktritt von deinem Vertrag erklären." },
  en: { notice: "You can declare your withdrawal from your contract here." },
} as const;

export const withdrawalText = {
  de: {
    eyebrow: "VERTRAG & SERVICE", title: "Rücktritt erklären",
    formTitle: "Deine Rücktrittserklärung", required: "Alle drei Angaben sind erforderlich.",
    name: "Vollständiger Name", email: "E-Mail-Adresse", contract: "Bezeichnung des Vertrags", contractHint: "Zum Beispiel: Trignal Standard – monatliches Abonnement.",
    declaration: "Hiermit erkläre ich den Rücktritt vom bezeichneten Vertrag.", submit: "Rücktritt bestätigen", sending: "Wird übermittelt …",
    privacy: "Informationen zur Verarbeitung deiner Angaben:", privacyLink: "Datenschutzerklärung",
    security: "Sicherheitsprüfung", checking: "Die Sicherheitsprüfung wird geladen …", verified: "Sicherheitsprüfung abgeschlossen.",
    retryCheck: "Sicherheitsprüfung wiederholen", checkUnavailable: "Die Sicherheitsprüfung ist derzeit nicht verfügbar. Du kannst deinen Rücktritt sofort per E-Mail erklären.",
    checkAgain: "Bitte führe die Sicherheitsprüfung erneut durch.", checkFields: "Bitte prüfe die markierten Angaben.",
    invalidName: "Bitte gib deinen vollständigen Namen ein.", invalidEmail: "Bitte gib eine gültige E-Mail-Adresse ein.", invalidContract: "Bitte bezeichne den Vertrag, von dem du zurücktrittst.",
    unavailable: "Die Übermittlung ist gerade nicht möglich. Versuche es später erneut oder erkläre deinen Rücktritt sofort per E-Mail.",
    unconfirmed: "Der Eingang konnte nicht bestätigt werden. Versuche dieselbe Erklärung erneut zu senden oder erkläre deinen Rücktritt sofort per E-Mail.",
    invalidBody: "Die Erklärung konnte nicht verarbeitet werden. Bitte prüfe deine Angaben. Du kannst deinen Rücktritt auch sofort per E-Mail erklären.",
    origin: "Das Formular kann von dieser Website-Adresse aus nicht übermittelt werden. Du kannst deinen Rücktritt sofort per E-Mail erklären.",
    alternative: "Alternativ direkt per E-Mail", emailAction: "E-Mail an support@trignal.app", noScript: "Für dieses Formular ist JavaScript erforderlich. Du kannst deinen Rücktritt stattdessen per E-Mail an support@trignal.app erklären.",
    success: "Eingang bestätigt", duplicate: "Diese Erklärung wurde bereits entgegengenommen. Angezeigt wird der ursprüngliche Eingangszeitpunkt.",
    received: "Deine Erklärung ist eingegangen am", localTime: "Zeitangabe in deiner lokalen Zeitzone.", receipt: "Eine Eingangsbestätigung wird dir per E-Mail zugesandt.",
    reference: "Referenz deiner Erklärung", newDeclaration: "Weitere Erklärung beginnen",
  },
  en: {
    eyebrow: "CONTRACT & SUPPORT", title: "Withdraw from your contract",
    formTitle: "Your withdrawal declaration", required: "All three fields are required.",
    name: "Full name", email: "Email address", contract: "Contract description", contractHint: "For example: Trignal Standard — monthly subscription.",
    declaration: "I hereby withdraw from the contract I have identified.", submit: "Confirm withdrawal", sending: "Submitting …",
    privacy: "Information about how your details are processed:", privacyLink: "Privacy policy",
    security: "Security check", checking: "Loading the security check …", verified: "Security check completed.",
    retryCheck: "Repeat security check", checkUnavailable: "The security check is currently unavailable. You can declare your withdrawal immediately by email.",
    checkAgain: "Please complete the security check again.", checkFields: "Please check the highlighted fields.",
    invalidName: "Please enter your full name.", invalidEmail: "Please enter a valid email address.", invalidContract: "Please identify the contract you wish to withdraw from.",
    unavailable: "Submission is currently unavailable. Please try again later or declare your withdrawal immediately by email.",
    unconfirmed: "Receipt could not be confirmed. Try submitting the same declaration again or declare your withdrawal immediately by email.",
    invalidBody: "The declaration could not be processed. Please check your entries. You can also declare your withdrawal immediately by email.",
    origin: "This form cannot be submitted from this website address. You can declare your withdrawal immediately by email.",
    alternative: "Alternatively, contact us by email", emailAction: "Email support@trignal.app", noScript: "This form requires JavaScript. Instead, you can declare your withdrawal by emailing support@trignal.app.",
    success: "Receipt confirmed", duplicate: "This declaration has already been received. The original time of receipt is shown.",
    received: "Your declaration was received on", localTime: "Time shown in your local time zone.", receipt: "An acknowledgement of receipt will be sent to you by email.",
    reference: "Declaration reference", newDeclaration: "Start another declaration",
  },
} as const;
