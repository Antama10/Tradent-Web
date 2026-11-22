export const metadata = {
  title: "Tarife",
};

const plans = [
  {
    name: "Free",
    price: "0 €",
    description: "Trignal kostenlos nutzen.",
    features: [
      "3 offene Trades",
      "3 neue Trades pro Tag",
      "3 Wahrscheinlichkeitsabfragen pro Tag",
      "1 Push-Benachrichtigung pro Tag",
      "5 dauerhaft gespeicherte Trades",
      "3 Push-Subscriptions",
      "3 gespeicherte eigene Regeln",
      "1 aktive eigene Regel",
      "Keine Wahrscheinlichkeits- und kombinierte Regeln",
    ],
  },
  {
    name: "Standard",
    price: "Preis laut App Store / Google Play",
    description: "Mehr Kapazität für die regelmäßige Nutzung.",
    features: [
      "6 offene Trades",
      "6 neue Trades pro Tag",
      "25 Wahrscheinlichkeitsabfragen pro Tag",
      "6 Push-Benachrichtigungen pro Tag",
      "50 dauerhaft gespeicherte Trades",
      "6 Push-Subscriptions",
      "3 gespeicherte eigene Regeln",
      "2 aktive eigene Regeln",
      "Geplant: 5 gleichzeitig aktive Regeln nach Freigabe",
      "Wahrscheinlichkeits- und kombinierte Regeln verfügbar",
    ],
  },
  {
    name: "Pro",
    price: "Preis laut App Store / Google Play",
    description: "Die höchsten Trignal-Limits.",
    features: [
      "10 offene Trades",
      "10 neue Trades pro Tag",
      "50 Wahrscheinlichkeitsabfragen pro Tag",
      "15 Push-Benachrichtigungen pro Tag",
      "100 dauerhaft gespeicherte Trades",
      "10 Push-Subscriptions",
      "3 gespeicherte eigene Regeln",
      "3 aktive eigene Regeln",
      "Geplant: 8 gleichzeitig aktive Regeln nach Freigabe",
      "Wahrscheinlichkeits- und kombinierte Regeln verfügbar",
    ],
  },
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

            <p>{plan.description}</p>

            <ul>
              {plan.features.map(
                (feature) => (
                  <li key={feature}>
                    {feature}
                  </li>
                )
              )}
            </ul>
          </section>
        ))}
      </div>

      <p className="planned-note">Die Erweiterung auf 5 (Standard) beziehungsweise 8 (Pro) gleichzeitig aktive eigene Regeln ist geplant und noch nicht freigeschaltet. Bis dahin gelten die bisherigen Grenzen. Tageskontingente richten sich nach UTC.</p>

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