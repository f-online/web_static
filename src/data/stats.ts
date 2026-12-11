// Numbers shown on the start page (issue #9).
// From the production database on 2026-12-11: user_index (accounts since 2010) and log_archive
// (log_type 'result' = answered question; peak 322,508 on 2026-07-27).
export const stats: { value: string; label: string }[] = [
  { value: '440.000+', label: 'Lernkonten wurden auf F-Online schon angelegt' },
  { value: '320.000', label: 'Fragen werden an Spitzentagen im Sommer auf F-Online beantwortet' },
  { value: '1 von 3', label: 'Fahrschüler:innen in Österreich lernt mit F-Online' },
  { value: 'Seit 2007', label: 'kostenlos auf allen Handys und im Web' },
];
