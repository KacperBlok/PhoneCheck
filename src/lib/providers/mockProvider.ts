import type {
  DeviceMetadata,
  IdentifierValidationResult,
  LockCheckItem,
  ProviderCheckResult,
} from '../domain/types';
import { lookupTac } from '../domain/tacDatabase';
import type { ImeiProviderAdapter } from './providerAdapter';

export interface DemoPreset {
  id: string;
  label: string;
  badge: string;
  imei: string;
  shortDesc: string;
}

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: 'clean_iphone',
    label: 'iPhone 15 Pro · Czysty',
    badge: 'Niskie ryzyko',
    imei: '356789012345672',
    shortDesc: 'Wolny rynek, brak blokad, FMI OFF',
  },
  {
    id: 'carrier_installment',
    label: 'iPhone 15 · Umowa ratalna',
    badge: 'Podwyższone ryzyko',
    imei: '353912098765430',
    shortDesc: 'Dystrybucja Orange PL, sygnał aktywnych rat',
  },
  {
    id: 'blacklist_s24',
    label: 'Galaxy S24 Ultra · Blacklist',
    badge: 'Krytyczne ryzyko',
    imei: '358821044556675',
    shortDesc: 'Blokada windykacyjna / GSMA Blacklist',
  },
  {
    id: 'mdm_corporate',
    label: 'iPhone 14 Pro · MDM Firmowy',
    badge: 'Wysokie ryzyko',
    imei: '354490112233445',
    shortDesc: 'Aktywny profil MDM (zarządzanie zdalne)',
  },
];

interface ScenarioConfig {
  device: Omit<DeviceMetadata, 'provenance'>;
  simLock: LockCheckItem['status'];
  icloud: LockCheckItem['status'];
  mdm: LockCheckItem['status'];
  frp: LockCheckItem['status'];
  blacklist: 'clean' | 'blacklisted' | 'lost_stolen';
  carrier: string;
  countryMarket: string;
  installmentFlag: ProviderCheckResult['carrierRaw']['installmentFlag'];
  marketNotes: string;
}

const PRESET_SCENARIOS: Record<string, ScenarioConfig> = {
  '356789012345672': {
    device: {
      brand: 'Apple',
      model: 'iPhone 15 Pro',
      modelCode: 'A3102 (EU)',
      storage: '256 GB',
      color: 'Tytan naturalny',
      releaseYear: 2023,
      warrantyStatus: 'expired',
      activationDateEstimate: '2023-11-14',
    },
    simLock: 'unlocked',
    icloud: 'off',
    mdm: 'clean',
    frp: 'clean',
    blacklist: 'clean',
    carrier: 'Brak (dystrybucja detaliczna / Apple Store)',
    countryMarket: 'Polska / EEA',
    installmentFlag: 'none',
    marketNotes: 'Urządzenie z oficjalnej dystrybucji detalicznej, bez powiązania z umową operatorską.',
  },
  '353912098765430': {
    device: {
      brand: 'Apple',
      model: 'iPhone 15',
      modelCode: 'A3090 (EU)',
      storage: '128 GB',
      color: 'Czarny',
      releaseYear: 2023,
      warrantyStatus: 'active',
      activationDateEstimate: '2024-06-08',
    },
    simLock: 'unlocked',
    icloud: 'off',
    mdm: 'clean',
    frp: 'clean',
    blacklist: 'clean',
    carrier: 'Orange Polska (dystrybucja operatorska)',
    countryMarket: 'Polska',
    installmentFlag: 'active_contract_signal',
    marketNotes:
      'Brak SIM-locka (zgodnie ze standardem UE), ale profil dystrybucyjny wskazuje na sprzedaż w ofercie ratalnej operatora.',
  },
  '358821044556675': {
    device: {
      brand: 'Samsung',
      model: 'Galaxy S24 Ultra 5G',
      modelCode: 'SM-S928B/DS',
      storage: '512 GB',
      color: 'Titanium Gray',
      releaseYear: 2024,
      warrantyStatus: 'expired',
      activationDateEstimate: '2024-02-19',
    },
    simLock: 'unlocked',
    icloud: 'clean',
    mdm: 'clean',
    frp: 'locked',
    blacklist: 'blacklisted',
    carrier: 'Plus / Polkomtel (blokada windykacyjna)',
    countryMarket: 'Polska',
    installmentFlag: 'arrears_blocked',
    marketNotes:
      'IMEI zgłoszony na listę blokad z powodu braku spłaty rat lub zgłoszenia utraty urządzenia.',
  },
  '354490112233445': {
    device: {
      brand: 'Apple',
      model: 'iPhone 14 Pro',
      modelCode: 'A2890 (EU)',
      storage: '256 GB',
      color: 'Gwiezdna czerń',
      releaseYear: 2022,
      warrantyStatus: 'expired',
      activationDateEstimate: '2023-01-22',
    },
    simLock: 'unlocked',
    icloud: 'off',
    mdm: 'locked',
    frp: 'clean',
    blacklist: 'clean',
    carrier: 'T-Mobile Enterprise / Flota B2B',
    countryMarket: 'Niemcy / UE',
    installmentFlag: 'corporate_mdm',
    marketNotes:
      'Urządzenie przypisane do programu Apple Business Manager / MDM. Po resecie wymaga logowania firmowego.',
  },
};

const FALLBACK_DEVICES: Array<Omit<DeviceMetadata, 'provenance'>> = [
  {
    brand: 'Apple',
    model: 'iPhone 16 Pro',
    modelCode: 'A3293 (EU)',
    storage: '256 GB',
    color: 'Tytan pustynny',
    releaseYear: 2024,
    warrantyStatus: 'active',
    activationDateEstimate: '2025-01-10',
  },
  {
    brand: 'Samsung',
    model: 'Galaxy S23 5G',
    modelCode: 'SM-S911B/DS',
    storage: '128 GB',
    color: 'Phantom Black',
    releaseYear: 2023,
    warrantyStatus: 'expired',
    activationDateEstimate: '2023-07-04',
  },
  {
    brand: 'Google',
    model: 'Pixel 8 Pro',
    modelCode: 'GC3VE',
    storage: '256 GB',
    color: 'Obsidian',
    releaseYear: 2023,
    warrantyStatus: 'expired',
    activationDateEstimate: '2023-12-01',
  },
];

function deterministicHash(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export class MockImeiProvider implements ImeiProviderAdapter {
  readonly id = 'mock-demo-provider';
  readonly label = 'PhoneCheck Demo / Mock Adapter';
  readonly mode = 'mock' as const;

  isConfigured(): boolean {
    return true;
  }

  async lookup(identifier: IdentifierValidationResult): Promise<ProviderCheckResult> {
    const preset = PRESET_SCENARIOS[identifier.normalized];
    if (preset) {
      return this.buildResult(preset, 'external_mock');
    }

    const tacMatch = lookupTac(identifier.tac);
    const hash = deterministicHash(identifier.normalized);
    const fallbackDevice = FALLBACK_DEVICES[hash % FALLBACK_DEVICES.length];

    const device: Omit<DeviceMetadata, 'provenance'> = tacMatch?.matchedExact
      ? {
          brand: tacMatch.brand,
          model: tacMatch.model,
          modelCode: tacMatch.modelCode,
          storage: 'Nieznana (brak w samym TAC)',
          color: 'Nieznany (brak w samym TAC)',
          releaseYear: tacMatch.releaseYear,
          warrantyStatus: 'unknown',
          activationDateEstimate: null,
        }
      : tacMatch
        ? {
            brand: tacMatch.brand,
            model: tacMatch.model,
            modelCode: tacMatch.modelCode,
            storage: 'Nieznana (wymaga API producenta)',
            color: 'Nieznany (wymaga API producenta)',
            releaseYear: tacMatch.releaseYear,
            warrantyStatus: 'unknown',
            activationDateEstimate: null,
          }
        : fallbackDevice;

    const deviceProvenance = tacMatch ? 'verified_local' : 'external_mock';
    const isApple = device.brand === 'Apple';
    const carrierOptions = [
      {
        carrier: 'Wolny rynek (Retail EU)',
        flag: 'none' as const,
        sim: 'unlocked' as const,
        blacklist: 'clean' as const,
      },
      {
        carrier: 'Play / P4 Polska (dystrybucja operatorska)',
        flag: 'active_contract_signal' as const,
        sim: 'unlocked' as const,
        blacklist: 'clean' as const,
      },
      {
        carrier: 'AT&T USA (kontrakt operatora)',
        flag: 'active_contract_signal' as const,
        sim: 'locked' as const,
        blacklist: 'clean' as const,
      },
    ];
    const picked = carrierOptions[hash % carrierOptions.length];

    return this.buildResult(
      {
        device,
        simLock: picked.sim,
        icloud: isApple ? 'off' : 'clean',
        mdm: 'clean',
        frp: 'clean',
        blacklist: picked.blacklist,
        carrier: picked.carrier,
        countryMarket: picked.carrier.includes('USA') ? 'USA' : 'Polska / EEA',
        installmentFlag: picked.flag,
        marketNotes:
          'Model rozpoznany lokalnie po TAC; statusy blokad wygenerowane przez Mock Adapter.',
      },
      deviceProvenance
    );
  }

  private buildResult(
    cfg: ScenarioConfig,
    deviceProvenance: DeviceMetadata['provenance']
  ): ProviderCheckResult {
    const locks: LockCheckItem[] = [
      {
        id: 'sim_lock',
        label: 'Blokada SIM-lock',
        status: cfg.simLock,
        summary:
          cfg.simLock === 'unlocked'
            ? 'Odblokowany (No SIM Restrictions)'
            : cfg.simLock === 'locked'
              ? 'Zablokowany do sieci operatora'
              : 'Nieznany',
        detail:
          cfg.simLock === 'unlocked'
            ? 'Telefon obsługuje karty SIM wszystkich operatorów.'
            : 'Wymaga karty pierwotnego operatora lub oficjalnego zdjęcia blokady.',
        provenance: 'external_mock',
      },
      {
        id: 'icloud_fmi',
        label: cfg.device.brand === 'Apple' ? 'iCloud / Find My' : 'Blokada konta producenta',
        status: cfg.icloud,
        summary:
          cfg.icloud === 'off' || cfg.icloud === 'clean'
            ? 'Wyłączona (FMI OFF)'
            : 'Aktywna blokada konta',
        detail:
          cfg.icloud === 'off' || cfg.icloud === 'clean'
            ? 'Brak aktywnej blokady Find My / Activation Lock.'
            : 'Urządzenie jest powiązane z kontem poprzedniego właściciela.',
        provenance: 'external_mock',
        requiresPlus: true,
      },
      {
        id: 'mdm',
        label: 'Profil firmowy MDM / DEP',
        status: cfg.mdm,
        summary: cfg.mdm === 'clean' ? 'Brak nadzoru MDM' : 'Wykryto profil MDM',
        detail:
          cfg.mdm === 'clean'
            ? 'Urządzenie nie jest zarządzane przez serwer firmowy.'
            : 'Sprzęt należy do floty firmowej / leasingowej i może zostać zdalnie zablokowany.',
        provenance: 'external_mock',
        requiresPlus: true,
      },
      {
        id: 'google_frp',
        label: 'Google FRP (Factory Reset Protection)',
        status: cfg.frp,
        summary: cfg.frp === 'clean' ? 'Brak aktywnej blokady FRP' : 'Ryzyko aktywnej blokady FRP',
        detail:
          cfg.frp === 'clean'
            ? 'Nie zgłoszono blokady weryfikacji konta Google.'
            : 'Po resecie urządzenie może wymagać logowania na ostatnie konto Google.',
        provenance: 'external_mock',
        requiresPlus: true,
      },
      {
        id: 'blacklist_gsma',
        label: 'Blacklist / GSMA / Lost-Stolen',
        status: cfg.blacklist,
        summary:
          cfg.blacklist === 'clean'
            ? 'Czysty (Clean)'
            : cfg.blacklist === 'lost_stolen'
              ? 'Zgłoszony jako skradziony / zagubiony'
              : 'Na czarnej liście (Blacklisted)',
        detail:
          cfg.blacklist === 'clean'
            ? 'Brak wpisów na globalnych listach blokad GSMA.'
            : 'Numer IMEI znajduje się na liście blokad operatorskich (sieć odrzuca logowanie).',
        provenance: 'external_mock',
      },
    ];

    return {
      providerId: this.id,
      providerMode: this.mode,
      device: {
        ...cfg.device,
        provenance: deviceProvenance,
      },
      locks,
      carrierRaw: {
        originalCarrier: cfg.carrier,
        countryMarket: cfg.countryMarket,
        simLock: cfg.simLock,
        blacklistStatus: cfg.blacklist,
        installmentFlag: cfg.installmentFlag,
        marketNotes: cfg.marketNotes,
      },
    };
  }
}
