export const ENGINEERS = [
  {
    id: "kim",
    name: "Александр Ким",
    role: "Главный звукорежиссёр",
    exp: "10 лет опыта",
    rate: 15000, // тг/час
  },
  {
    id: "aidar",
    name: "Айдар Нурланов",
    role: "Звукорежиссёр",
    exp: "7 лет опыта",
    rate: 12000,
  },
];

export const TIME_SLOTS = [
  "10:00","11:00","12:00","13:00",
  "14:00","15:00","16:00","17:00",
  "18:00","19:00","20:00",
];

// если нужно — разные цены по услугам
export const SERVICE_PRICE_MULTIPLIER = {
  record: 1,
  mixmaster: 1,
  record_mixmaster: 1.2,
  consult: 0.8,
  all_inclusive: 1.5,
};
