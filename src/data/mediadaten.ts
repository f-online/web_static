// Numbers for /at/mediadaten/, taken from the old Mediadaten page (landing-werbung, April 2025).
// Update them here.

// footnotes: 1 = market share, 2 = power users
export const reach: { value: string; label: string; note?: number }[] = [
  { value: '30 %', label: 'Marktanteil', note: 1 },
  { value: '40.000', label: 'Registrierungen pro Jahr' },
  { value: '15.000', label: 'Power-User pro Jahr', note: 2 },
  { value: '60.000', label: 'aktive App-Installationen (iOS & Android)' },
  { value: '500.000', label: 'gelernte Fragen pro Tag' },
];

export const notes = {
  1: 'Statistik Austria: Führerschein-Ersterteilungen 2023: 77.261',
  2: 'User, die über 500 Fragen gelernt haben',
};

export const audience: { value: string; label: string }[] = [
  { value: '200.000', label: 'Visits pro Monat' },
  { value: '30.000', label: 'Unique User pro Monat' },
  { value: '4.000', label: 'Unique User pro Tag' },
  { value: '80 %', label: 'mobile User' },
  { value: '25 min', label: 'durchschnittliche Session-Dauer' },
];

// Play Store reviews about the ads in the app
export const testimonials: { name: string; text: string }[] = [
  {
    name: 'Lukas',
    text: 'Die App bietet alle Fragen und ist somit die einzig mir bekannte Möglichkeit, diese auch kostenlos üben zu können. Das bisschen Werbung ist ein geringer Preis für das, was sie bietet finde ich.',
  },
  {
    name: 'Ines',
    text: 'super app! habe ausschließlich mit dieser app gelernt - alle fragen sind enthalten und man kann sich exzellent auf die prüfung vorbereiten 👍 ein lob an die Entwickler und das Team der App das es dazu noch gratis ist 👏🎉 da die app gratis ist, ist natürlich auch Werbung im spiel, die aber auf keinen Fall zu übertrieben oder lästig ist 👍',
  },
  {
    name: 'Lisa',
    text: 'Einfach nur Danke für diese tolle App! Hab dadurch meinen B-Führerschein super gemeistert - *leider* ließ ich mir von der neuen Fahrschule für den A-Schein eine teure andere App einreden, wo ich nicht mal auf alle Module zugreifen kann..! Ich empfehle F-Online jeden weiter!',
  },
];

export const contactMail = 'werbung@f-online.at';
