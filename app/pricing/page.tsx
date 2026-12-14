export const metadata = {
  title: "Tarife",
};

const plans = [
  { name: "Free", price: "Kostenlos", open: 3, daily: 3, queries: 3, push: 1, saved: 3, active: 1, historical: false, trades: 5 },
  { name: "Standard", price: "Preis laut App Store / Google Play", open: 6, daily: 6, queries: 25, push: 6, saved: 6, active: 6, historical: true, trades: 100 },
  { name: "Pro", price: "Preis laut App Store / Google Play", open: 10, daily: 10, queries: 50, push: 15, saved: 10, active: 10, historical: true, trades: 200 },
];

export default function PricingPage() {
  return (
    <article className="legal-page pricing-page">
      <h1>Trignal Tarife</h1>

      <p>
        Trignal kann kostenlos genutzt oder über ein
        monatliches Standard- bzw. Pro-Abonnement erweitert
        werden.
      </p>

      <div className="pricing-grid">
        {plans.map((plan) => (
          <section
            className="pricing-card"
            key={plan.name}
          >
            <h2>{plan.name}</h2>

            <p className="pricing-price">
              {plan.price}
            </p>

            <p>{plan.historical
              ? "Mit Bedingungen aus der historischen Häufigkeit in Eigenen Regeln"
              : "Ohne Bedingungen aus der historischen Häufigkeit"}</p>

            <ul>
              <li>Gleichzeitig offene Trades: {plan.open}</li>
              <li>Neue Trades pro Tag: {plan.daily}</li>
              <li>Abfragen „Historische Häufigkeit“ pro Tag: {plan.queries}</li>
              <li>Push-Benachrichtigungen pro Tag: {plan.push}</li>
              <li>Gespeicherte eigene Regeln: {plan.saved}</li>
              <li>Gleichzeitig aktive eigene Regeln: {plan.active}</li>
              <li>Bedingungen „Historische Häufigkeit“ und „Fallzahl“ in Eigenen Regeln: {plan.historical ? "Ja" : "Nein"}</li>
              <li>Dauerhaft gespeicherte Trades: {plan.trades}</li>
            </ul>
          </section>
        ))}
      </div>

      <p className="planned-note">Tageskontingente gelten pro Kalendertag (UTC).</p>

      <section className="pricing-information">
        <h2>Abonnements</h2>

        <p>
          Standard und Pro sind monatliche Abonnements.
          Es gibt keine kostenlose Testphase. Der Free-Tarif
          steht als dauerhaft kostenlose Alternative zur
          Verfügung.
        </p>

        <p>
          Kostenpflichtige Abonnements werden ausschließlich
          über den Apple App Store beziehungsweise Google Play
          abgeschlossen und abgerechnet.
        </p>

        <p>
          Ein Abonnement verlängert sich automatisch, sofern
          es nicht nach den für den jeweiligen Store geltenden
          Bedingungen rechtzeitig gekündigt wird. Verwaltung
          und Kündigung erfolgen über das jeweilige
          Store-Konto.
        </p>

        <p>
          Die beim Kauf im Apple App Store oder bei Google Play
          angezeigten Preise und Bedingungen sind für den
          konkreten Kauf maßgeblich.
        </p>
      </section>

      <section className="pricing-information">
        <h2>Hinweis zu Trignal</h2>

        <p>
          Trignal ist eine Analyse- und Simulationsanwendung.
          Trignal führt keine Echtgeld-Trades aus, verwahrt
          keine Kundengelder und stellt keine Verbindung zu
          einem Broker- oder Exchange-Konto des Nutzers her.
        </p>
      </section>
    </article>
  );
}