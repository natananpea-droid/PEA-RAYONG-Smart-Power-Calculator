export interface Appliance {
  id: string;
  nameTh: string;
  nameEn: string;
  brandAndModel: string;
  estimatedWatts: number;
  wattsRange?: string;
  typicalDailyHours: number;
  quantity: number;
  // Estimated percentage of usage during Peak hours (09:00 - 22:00 Mon-Fri)
  peakPercent: number; 
  savingTips: string[];
  isCustom?: boolean;
}

export interface PresetAppliance {
  nameTh: string;
  nameEn: string;
  estimatedWatts: number;
  wattsRange: string;
  typicalDailyHours: number;
  peakPercent: number;
  savingTips: string[];
}

export interface PEAPackage {
  id: string;
  sizeKw: number;
  phase: 1 | 3;
  priceBath: number;
  avgMonthlyYieldUnits: number;
  desc: string;
}

export interface CalculationResult {
  totalUnits: number;
  totalDailyUnits: number;
  // Standard meter totals
  standardBaseCost: number;
  standardFtCost: number;
  standardServiceCharge: number;
  standardVat: number;
  standardTotalCost: number;
  // TOU meter totals
  touPeakUnits: number;
  touOffPeakUnits: number;
  touPeakCost: number;
  touOffPeakCost: number;
  touBaseCost: number;
  touFtCost: number;
  touServiceCharge: number;
  touVat: number;
  touTotalCost: number;
  // Solar benefits
  recommendedSolarPackage: PEAPackage | null;
  solarReductionUnits: number; // units saved per month
  solarSavingsBaht: number; // money saved per month
  paybackYears: number; // payback period
}
