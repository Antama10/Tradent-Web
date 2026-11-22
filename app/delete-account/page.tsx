import {
  DeleteAccountClient,
} from "./delete-account-client";


export const metadata = {
  title:
    "Trignal-Account löschen",

  description:
    "Trignal-Account innerhalb oder außerhalb der App sicher und dauerhaft löschen.",
};


export default function DeleteAccountPage() {
  return (
    <article className="legal-page">
      <h1>
        Trignal-Account löschen
      </h1>

      <p>
        Du kannst deinen
        Trignal-Account jederzeit direkt
        innerhalb der Trignal-App löschen.
      </p>

      <p>
        Falls du keinen Zugriff mehr auf
        die App hast, kannst du die
        Account-Löschung alternativ über
        diese Website durchführen.
      </p>

      <DeleteAccountClient />
    </article>
  );
}

