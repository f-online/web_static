import { QUESTIONS_LAST_UPDATE, QUESTIONS_MINISTRY_DATE } from './questionsDate';

// Shown in this order. Pages can show only the first N entries (see FAQ.astro).
export const faqs: { question: string; answer: string }[] = [
  {
    question: 'Welche Prüfungsfragen werden verwendet?',
    answer: `<p>Auf F-Online werden nur die offiziellen Fragen des österreichichen Verkehrsministeriums verwendet (letzte Aktualisierung der offiziellen Fragen vom ${QUESTIONS_LAST_UPDATE}; Fragenstand Ministerium: ${QUESTIONS_MINISTRY_DATE}). Die Fragen erhalten wir direkt vom Verkehrsministerium. Derzeit sind es über 3.000 Fragen, die wir auf F-Online in den verschiedensten Führerscheinmodule (A,B,C,D,E,F,BE,AM-Moped) anbieten können. Änderungen des Verkehrsministeriums werden sofort auf F-Online aktualisiert. Die Fragen sind daher immer aktuell und up to date (Fragenstand: ${QUESTIONS_LAST_UPDATE}).</p>`,
  },
  {
    question: 'Kann ich auf den Moped Führerschein lernen?',
    answer: `<p>Ja, F-Online bietet auch die aktuellen Prüfungsfragen zum Moped-Führerschein und du kannst online auf den Moped-Führerschein lernen. Wie immer mit den aktuellen Prüfungsfragen und kostenlos.</p>`,
  },
  {
    question: 'Wie kann ich F-Online kontaktieren? Wo kann ich mich melden?',
    answer: `<p>Du kannst uns jederzeit kontaktieren:<br />Per Email: <a href="mailto:info@f-online.at">info@f-online.at</a><br />Per Facebook: <a href="https://www.facebook.com/fonline.at">https://www.facebook.com/fonline.at</a></p>`,
  },
  {
    question: 'Ich kann mich nicht einloggen.',
    answer: `<p>Bitte überprüfe die Schreibweise deiner Email Adresse und deines Passwortes. Solltest du trotzdem noch Probleme haben, kontaktiere uns bitte unter <a href="mailto:info@f-online.at">info@f-online.at</a></p>`,
  },
  {
    question: 'Ich habe mein Passwort vergessen.',
    answer: `<p>Kein Problem, du kannst dir ein neues Passwort <a href="https://app.f-online.at/#forgotpwd">hier zusenden</a> lassen. Das neue Passwort wird dir dann an deine Email Adresse versandt. Wenn du nicht mit dem neuen Passwort zum Lernen eingeloggt hast, kannst du das Passwort wieder unter Einstellungen auf dein Wunschpasswort ändern.</p>`,
  },
  {
    question: 'Wie wird F-Online finanziert?',
    answer: `<p>Natürlich muss auch F-Online finanziert werden, da der Betrieb einer solchen Plattform nicht kostenlos ist. Um F-Online zu finanzieren, wird daher auf jeder Webseite von f-online.at Werbung eingeblendet. Diese Werbung ermöglicht dir als Benutzer, dass du das Service und alle Führerscheinfragen bei F-Online kostenlos nutzen kannst.</p>
<p>Wir freuen uns aber auch über jede <a href="https://www.paypal.com/cgi-bin/webscr?cmd=_s-xclick&amp;hosted_button_id=RL9PYUBA3MJ2S&amp;source=url">Spende</a>, mit der ihr mithelft dass wir F-Online weiter betreiben können.</p>`,
  },
  {
    question: 'Ist die Anmeldung und Benutzung kostenlos?',
    answer: `<p>Ja, die Anmeldung und Benutzung von F-Online ist völlig kostenlos. Es entstehen keine weiteren Kosten.</p>`,
  },
];
