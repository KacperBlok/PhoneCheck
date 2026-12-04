export interface CarrierImeiChecker {
  id: 'play' | 'orange' | 'tmobile' | 'plus';
  name: string;
  url: string;
  resultType: 'instant' | 'email';
  note: string;
}

export const POLISH_CARRIER_CHECKERS: CarrierImeiChecker[] = [
  {
    id: 'play',
    name: 'Play',
    url: 'https://www.play.pl/uslugi/sprawdz-wlasciciela-telefonu-imei',
    resultType: 'instant',
    note: 'Wynik natychmiast na stronie po wpisaniu IMEI (bez e-maila).',
  },
  {
    id: 'orange',
    name: 'Orange',
    url: 'https://www.orange.pl/zobacz/weryfikacja-imei',
    resultType: 'email',
    note: 'Weryfikuje urządzenia ratalne (po 23.11.2020 r.); wynik trafia na e-mail.',
  },
  {
    id: 'tmobile',
    name: 'T-Mobile',
    url: 'https://www.t-mobile.pl/c/sprawdzenie-imei',
    resultType: 'email',
    note: 'Sprawdza status prawny i ratalny w bazie T-Mobile; wynik na e-mail.',
  },
  {
    id: 'plus',
    name: 'Plus',
    url: 'https://www.plus.pl/formularze/formularz-imei',
    resultType: 'email',
    note: 'Weryfikuje własność Polkomtel i niespłacone raty; wynik na e-mail.',
  },
];
