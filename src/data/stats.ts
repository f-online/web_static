// Numbers shown on the start page (issue #9).
// From the production database on 2026-12-11: user_index (accounts since 2010) and log_archive.
// Answered questions on the peak day 2026-07-27: 322,508 'result' rows (learning mode) plus 58,200 questions
// in 2,785 finished exams (examfinish -> exam -> SUM(top_count) of the model). Guests are not logged.
// prefix: small text above the number, e.g. "bis zu". **text** in a label is highlighted.
export const stats: { prefix?: string; value: string; label: string }[] = [
  { value: '440.000+', label: 'Lernkonten wurden auf F-Online schon angelegt' },
  { prefix: 'bis zu', value: '380.000', label: 'beantwortete Fragen pro Tag' },
  { value: '1 von 3', label: 'Fahrschüler:innen in Österreich lernt mit F-Online' },
  { value: 'Seit 2007', label: '**kostenlos** auf allen Handys und im Web' },
];
