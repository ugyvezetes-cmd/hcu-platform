export type HcuSector = 'EE' | 'RE' | 'BU' | 'WM' | 'AG' | 'TR';

export interface HcuSerialComponents {
  sector: HcuSector;
  year: number;
  projectId: string;
  vintage: number;
  serial: number;
}

export class HcuSerialUtil {
  private static readonly SECTOR_CODES: Record<string, HcuSector> = {
    'energy-efficiency': 'EE',
    'renewable-energy': 'RE',
    'buildings': 'BU',
    'waste-management': 'WM',
    'agriculture': 'AG',
    'transport': 'TR',
  };

  static generateSerial(components: HcuSerialComponents): string {
    const {
      sector,
      year,
      projectId,
      vintage,
      serial,
    } = components;

    // Validate inputs
    if (!this.isValidSector(sector)) {
      throw new Error(`Invalid sector code: ${sector}`);
    }

    if (year < 2000 || year > 9999) {
      throw new Error(`Year must be between 2000 and 9999`);
    }

    if (vintage < 2000 || vintage > 9999) {
      throw new Error(`Vintage must be between 2000 and 9999`);
    }

    if (serial < 1 || serial > 999999) {
      throw new Error(`Serial must be between 1 and 999999`);
    }

    // Format: HU-HCU-[SECTOR]-[YEAR]-[PROJECT]-[VINTAGE]-[SERIAL]
    return `HU-HCU-${sector}-${year}-${projectId.toUpperCase()}-${vintage}-${String(serial).padStart(6, '0')}`;
  }

  static parseSerial(serial: string): HcuSerialComponents {
    const pattern =
      /^HU-HCU-([A-Z]{2})-(\d{4})-([A-Z0-9]+)-(\d{4})-(\d{6})$/;
    const match = serial.match(pattern);

    if (!match) {
      throw new Error(`Invalid HCU serial format: ${serial}`);
    }

    const [, sector, year, projectId, vintage, serialNum] = match;

    return {
      sector: sector as HcuSector,
      year: parseInt(year, 10),
      projectId,
      vintage: parseInt(vintage, 10),
      serial: parseInt(serialNum, 10),
    };
  }

  static isValidSerial(serial: string): boolean {
    try {
      this.parseSerial(serial);
      return true;
    } catch {
      return false;
    }
  }

  private static isValidSector(sector: string): sector is HcuSector {
    return Object.values(this.SECTOR_CODES).includes(sector as HcuSector);
  }

  static getSectorDescription(sector: HcuSector): string {
    const descriptions: Record<HcuSector, string> = {
      EE: 'Energy Efficiency',
      RE: 'Renewable Energy',
      BU: 'Buildings',
      WM: 'Waste Management',
      AG: 'Agriculture',
      TR: 'Transport',
    };

    return descriptions[sector] || 'Unknown';
  }
}
