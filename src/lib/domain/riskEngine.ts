import type {
  BuyerChecklistItem,
  CarrierInstallmentAnalysis,
  ProviderCheckResult,
  RiskLevel,
} from './types';

/**
 * Evaluates carrier, financing/installment risk ("wzięta umowa / non-payment")
 * and builds an explainable assessment with clear separation of facts vs estimates.
 */
export function assessCarrierAndInstallmentRisk(
  providerResult: ProviderCheckResult
): CarrierInstallmentAnalysis {
  const { carrierRaw, locks } = providerResult;
  const hasMdm = locks.some((l) => l.id === 'mdm' && (l.status === 'locked' || l.status === 'on'));
  const hasIcloud = locks.some(
    (l) => l.id === 'icloud_fmi' && (l.status === 'locked' || l.status === 'on')
  );
  const isSimLocked = carrierRaw.simLock === 'locked';

  let riskScore = 10;
  let financingStatus: CarrierInstallmentAnalysis['financingStatus'] = 'paid_off_likely';
  let headline = 'Niskie ryzyko blokady ratalnej';
  let explanation =
    'Brak sygnałów o zaległościach ratalnych ani aktywnej blokadzie na listach GSMA. Urządzenie nie wykazuje oznak zadłużenia u operatora.';

  if (carrierRaw.blacklistStatus === 'lost_stolen' || carrierRaw.blacklistStatus === 'blacklisted') {
    riskScore = 96;
    financingStatus =
      carrierRaw.installmentFlag === 'arrears_blocked' ? 'non_payment_blocked' : 'unknown';
    headline = 'Krytyczne ryzyko: urządzenie na czarnej liście';
    explanation =
      'Numer IMEI figuruje w bazie blokad (Blacklist / Lost-Stolen lub blokada windykacyjna operatora). Urządzenie może nie logować się do sieci komórkowych.';
  } else if (carrierRaw.installmentFlag === 'arrears_blocked') {
    riskScore = 92;
    financingStatus = 'non_payment_blocked';
    headline = 'Krytyczne ryzyko: blokada z tytułu zaległych rat';
    explanation =
      'Adapter zgłosił blokadę powiązaną z brakiem spłaty zobowiązań wobec operatora lub podmiotu finansującego (non-payment block).';
  } else if (carrierRaw.installmentFlag === 'active_contract_signal') {
    riskScore = 64;
    financingStatus = 'active_installment_suspected';
    headline = 'Podwyższone ryzyko: urządzenie prawdopodobnie z aktywnej umowy ratalnej';
    explanation =
      'Urządzenie pochodzi z dystrybucji operatorskiej i wykazuje cechy sprzętu objętego spłatą ratalną. Jeśli pierwotny abonent przestanie płacić raty, operator może zablokować IMEI zdalnie.';
  } else if (carrierRaw.installmentFlag === 'corporate_mdm' || hasMdm) {
    riskScore = 72;
    financingStatus = 'corporate_fleet';
    headline = 'Wysokie ryzyko: profil firmowy MDM / leasing';
    explanation =
      'Wykryto powiązanie z zarządzaniem flotą firmową (MDM/DEP). Urządzenie może należeć do firmy lub leasingodawcy i zostać zdalnie zablokowane po resecie.';
  } else if (isSimLocked) {
    riskScore = 44;
    financingStatus = 'unknown';
    headline = 'Średnie ryzyko: aktywna blokada SIM-lock operatora';
    explanation =
      'Urządzenie jest przypisane do konkretnej sieci (SIM-lock). Często oznacza to trwającą umowę lub ograniczenie regionalne operatora.';
  } else if (hasIcloud) {
    riskScore = Math.max(riskScore, 78);
  }

  const riskLevel: RiskLevel =
    riskScore >= 80
      ? 'critical'
      : riskScore >= 60
        ? 'high'
        : riskScore >= 30
          ? 'medium'
          : 'low';

  return {
    originalCarrier: carrierRaw.originalCarrier,
    countryMarket: carrierRaw.countryMarket,
    financingStatus,
    riskLevel,
    riskScore,
    headline,
    explanation,
    mechanismNotes: [
      'W Polsce i UE operatorzy (np. Plus, Orange, T-Mobile, Play) mogą zablokować numer IMEI w sieci w przypadku braku spłaty rat za sprzęt zakupiony w ofercie ratalnej lub abonamentowej.',
      'Blokada ratalna często następuje z opóźnieniem (30–90 dni po pierwszej niezapłaconej fakturze), dlatego telefon może działać w dniu zakupu i zostać zablokowany później.',
      'W trybie Demo/Mock dane o finansowaniu są symulowane; w wersji produkcyjnej wymagają integracji z oficjalnym dostawcą danych operatorskich (GSMA / Carrier Check API).',
    ],
    dataLimitations:
      'Żaden publiczny serwis nie ma bezpośredniego wglądu w prywatne harmonogramy spłat banków ani wewnętrzne systemy bilingowe wszystkich operatorów w czasie rzeczywistym. Wynik łączy status GSMA/SIM-lock oraz estymację ryzyka.',
    provenance: providerResult.providerMode === 'mock' ? 'estimated' : 'external_api',
  };
}

/**
 * Generates contextual second-hand buyer recommendations ("Na co uważać przed zakupem z drugiej ręki").
 */
export function buildBuyerChecklist(
  analysis: CarrierInstallmentAnalysis,
  providerResult: ProviderCheckResult
): BuyerChecklistItem[] {
  const items: BuyerChecklistItem[] = [
    {
      id: 'proof_of_purchase',
      title: 'Zweryfikuj dowód zakupu i formę płatności',
      description:
        'Poproś o fakturę VAT lub paragon. Jeśli telefon kupiono u operatora (np. na raty), upewnij się, że raty zostały w pełni spłacone (w Polsce do momentu spłaty właścicielem bywa operator lub sprzedawca odpowiada za dług).',
      priority: analysis.riskScore >= 50 ? 'critical' : 'recommended',
    },
    {
      id: 'account_logout',
      title: 'Wymagaj pełnego wylogowania z iCloud / konta Google',
      description:
        'Przed przekazaniem gotówki wykonaj pełny reset urządzenia do ustawień fabrycznych przy sprzedającym i przejdź ekran aktywacji, aby wykluczyć Activation Lock lub Google FRP.',
      priority: 'critical',
    },
    {
      id: 'match_imei',
      title: 'Porównaj IMEI z *#06# z pudełkiem i tacką SIM',
      description:
        'Wybierz *#06# na klawiaturze telefonu i sprawdź, czy numer IMEI zgadza się z tym na pudełku, fakturze oraz w raporcie PhoneCheck.',
      priority: 'recommended',
    },
    {
      id: 'mdm_check',
      title: 'Uważaj na profile MDM (sprzęt poleasingowy / firmowy)',
      description:
        'Podczas konfiguracji po resecie zwróć uwagę na ekran „Zarządzanie zdalne” (Remote Management). Jeśli się pojawi, nie kupuj urządzenia bez pisemnego zwolnienia z MDM przez firmę.',
      priority:
        providerResult.locks.some((l) => l.id === 'mdm' && l.status === 'locked')
          ? 'critical'
          : 'recommended',
    },
  ];

  if (analysis.riskLevel === 'high' || analysis.riskLevel === 'critical') {
    items.unshift({
      id: 'high_risk_stop',
      title: 'Wstrzymaj zakup do czasu wyjaśnienia statusu',
      description:
        'Raport wykazał podwyższone lub krytyczne ryzyko blokady (lista blokad, MDM lub sygnał aktywnych rat). Zakup bez pisemnego potwierdzenia spłaty i zdjęcia blokady grozi utratą zasięgu lub dostępu do telefonu.',
      priority: 'critical',
    });
  }

  return items;
}
