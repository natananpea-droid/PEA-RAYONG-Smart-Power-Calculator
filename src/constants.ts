import { PresetAppliance, PEAPackage, CalculationResult, Appliance } from "./types";

export const PRESET_APPLIANCES: Record<string, PresetAppliance> = {
  air_12k: {
    nameTh: "เครื่องปรับอากาศ (12,000 BTU)",
    nameEn: "Air Conditioner (12,000 BTU)",
    estimatedWatts: 1000,
    wattsRange: "900W - 1,200W",
    typicalDailyHours: 8,
    peakPercent: 50, // 50% Peak (day time), 50% Off-Peak (night/weekend)
    savingTips: [
      "ตั้งอุณหภูมิที่ 25-26 องศาเซลเซียส แล้วเปิดพัดลมช่วยกระจายความเจ็น จะประหยัดไฟขึ้นได้ 10%",
      "ล้างแอร์เป็นประจำทุกๆ 6 เดือน เพื่อเพิ่มประสิทธิภาพและลดภาระการทำงานของเครื่อง",
      "ปิดประตูปิดหน้าต่างให้สนิท และหลีกเลี่ยงการใช้เครื่องใช้ไฟฟ้าที่ให้ความร้อนในห้องปรับอากาศ"
    ]
  },
  air_18k: {
    nameTh: "เครื่องปรับอากาศ (18,000 BTU)",
    nameEn: "Air Conditioner (18,000 BTU)",
    estimatedWatts: 1500,
    wattsRange: "1,400W - 1,800W",
    typicalDailyHours: 8,
    peakPercent: 50,
    savingTips: [
      "เลือกใช้แอร์ระบบ Inverter ซึ่งปรับรอบคอมเพรสเซอร์อัตโนมัติ ช่วยลดการเสียพลังงานได้ 30%",
      "ล้างแผ่นกรองอากาศด้วยตัวเองทุกๆ 2 สัปดาห์ เพื่อทางลมผ่านสะดวก",
      "วางเครื่องคอนเดนซิ่งไว้ซีกตะวันตกหรือใต้ใต้ร่มเงาไม้เพื่อไม่ให้ร้อนจัด"
    ]
  },
  refrigerator: {
    nameTh: "ตู้เย็น (2 ประตู / 7-10 คิว)",
    nameEn: "Refrigerator (2-Door)",
    estimatedWatts: 150,
    wattsRange: "100W - 200W",
    typicalDailyHours: 24, // fridge runs all day
    peakPercent: 40, // standard distribution of day vs night/weekend
    savingTips: [
      "ไม่นำของร้อนจัดใส่เข้าตู้เย็นทันที ควรตั้งทิ้งไว้ภายนอกให้เย็นลงก่อน",
      "หลีกเลี่ยงการเปิดตู้เย็นค้างไว้เป็นเวลานาน หรือเปิดบ่อยเกินความจำเป็น",
      "ตั้งตู้เย็นห่างจากผนังโดยรอบอย่างน้อย 15 ซม. เพื่อเพิ่มพื้นที่ระบายความร้อน"
    ]
  },
  tv: {
    nameTh: "โทรทัศน์ LED (55 นิ้ว)",
    nameEn: "LED TV (55\")",
    estimatedWatts: 120,
    wattsRange: "80W - 150W",
    typicalDailyHours: 4,
    peakPercent: 60,
    savingTips: [
      "เมื่อไม่ได้ใช้งาน ควรปิดสวิตช์หลักหรือถอดปลั๊กออก เพราะโหมดสแตนด์บายยังมีกินไฟประมาณ 1-3 วัตต์",
      "ปรับระดับความสว่างของหน้าจอและระดับเสียงให้อยู่ในจุดที่เหมาะสม",
      "เลือกใช้ทีวีที่ได้รับมาตรฐานฉลากประหยัดไฟเบอร์ 5"
    ]
  },
  washing_machine: {
    nameTh: "เครื่องซักผ้า (ฝาหน้า/ฝาบน)",
    nameEn: "Washing Machine",
    estimatedWatts: 500,
    wattsRange: "300W - 800W",
    typicalDailyHours: 1,
    peakPercent: 30, // mostly run on weekends (Off-Peak) or mornings
    savingTips: [
      "รวบรวมผ้าซักให้ได้ปริมาณเต็มความจุของถังซักต่อการซักหนึ่งครั้ง เพื่อใช้ไฟและน้ำอย่างคุ้มค่า",
      "หลีกเลี่ยงการใช้ระบบซักด้วยน้ำร้อน หากไม่จำเป็น เนื่องจากขดลวดฮีตเตอร์กินไฟสูงมาก",
      "ควรปั่นแห้งเฉพาะผ้าหนาที่จะแห้งช้าเท่านั้น ผ้าบางควรผึ่งลมตากดีกว่า"
    ]
  },
  microwave: {
    nameTh: "เตาอบไมโครเวฟ (20 ลิตร)",
    nameEn: "Microwave Oven",
    estimatedWatts: 800,
    wattsRange: "700W - 1,200W",
    typicalDailyHours: 0.5,
    peakPercent: 70, // lunch/dinner times
    savingTips: [
      "ใช้ภาชนะกว้างบางเพื่อกระจายความร้อนให้สม่ำเสมอทำให้อาหารอุ่นร้อนได้เร็วขึ้น",
      "ละลายน้ำแข็งของอาหารแช่แข็งในตู้เย็นเย็นช่องธรรมดาหรือตั้งทิ้งไว้ก่อนอุ่น แทนการกะเร่งละลายด้วยโหมดละลายของไมโครเวฟ",
      "ถอดปลั๊กทุกครั้งหลังเสร็จสิ้นการใช้งาน เนื่องจากหน้าปัดดิจิตอลคอยกินไฟตลอดเวลา"
    ]
  },
  water_heater: {
    nameTh: "เครื่องทำน้ำอุ่น (3,500W)",
    nameEn: "Electric Water Heater",
    estimatedWatts: 3500,
    wattsRange: "3,000W - 4,500W",
    typicalDailyHours: 0.5,
    peakPercent: 50,
    savingTips: [
      "ตั้งอุณหภูมิให้อุ่นพอดี (ไม่ร้อนจัดจนต้องเปิดน้ำเย็นผสมระบาย) จะลดภาระขดลวดฮีตเตอร์ฮีตได้อย่างดี",
      "ปิดสวิตช์เครื่องทันทีระหว่งถูสบู่เพื่อหยุดการต้มน้ำฟรีเป็นเวลานาน",
      "เลือกใช้หัวฝักบัวแบบประหยัดน้ำ (ฝักบัวรูเล็ก) เพื่อใช้น้ำน้อยลงส่งผลใหใช้ไฟต้มน้อยลงด้วย"
    ]
  },
  fan: {
    nameTh: "พัดลมตั้งพื้น (16 นิ้ว)",
    nameEn: "Stand Fan (16\")",
    estimatedWatts: 50,
    wattsRange: "40W - 65W",
    typicalDailyHours: 12,
    peakPercent: 45,
    savingTips: [
      "เปิดพัดลมเพื่อช่วยลดการใช้แอร์ หากรู้สึกไม่ร้อนมาก อาจเปิดแค่พัดลมความเร็วนุ่มนวล",
      "หมั่นทำความสะอาดใบพัด ตะแกรงหน้าและหลัง รวมถึงปัดฝุ่นที่แกนมอเตอร์เป็นประจำเพื่อลดความหนืดหน่วง",
      "ถอดปลั๊กเมื่อไม่มีใครใช้งาน เพื่อความปลอดภัยและหยุดวงจรแสตนด์บาย"
    ]
  },
  rice_cooker: {
    nameTh: "หม้อหุงข้าวไฟฟ้า",
    nameEn: "Electric Rice Cooker",
    estimatedWatts: 600,
    wattsRange: "500W - 800W",
    typicalDailyHours: 0.5,
    peakPercent: 60,
    savingTips: [
      "กะเวลาหุงข้าวให้สุกพอดีใกล้กับเวลาที่จะรับประทานอาหาร ไม่หุงล่วงหน้าและเปิดโหมดอุ่นคาทิ้งไว้นานๆ",
      "ไม่ควรเปิดฝาหม้อขณะข้าวเริ่มเดือดและกำลังสุก เพราะความร้อนสูญเสียออกไประบบจะทำให้อุณหภูมิตกต้องต้มซ้ำกินไฟนานขึ้น",
      "ดูแลให้แผ่นความร้อนที่ก้นและตัวหม้อในสะอาดแห้งสนิท สัมผัสแน่น จะถ่ายเทความร้อนได้ดีที่สุด"
    ]
  },
  computer: {
    nameTh: "คอมพิวเตอร์ตั้งโต๊ะทำงาน",
    nameEn: "Desktop Computer",
    estimatedWatts: 200,
    wattsRange: "150W - 350W",
    typicalDailyHours: 6,
    peakPercent: 80, // mostly during work hours
    savingTips: [
      "ตั้งค่าระบบประหยัดพลังงาน (Sleep Mode) เพื่อดับจอภาพและเข้าสู่สภาวะกินไฟต่ำ เมื่อไม่ได้สัมผัสเกิน 5 นาที",
      "ปิดเครื่องทันทีเมื่อเลิกใช้งานเป็นเวลานาน โดยเฉพาะปิดสวิตช์รางปลั๊กพ่วงช่วยป้องกันสภาวะไฟลัดและกระแสไหลเวียนเงียบ",
      "ปรับระดับความสว่างจอภาพไม่ให้สว่างจ้าเกินไป นอกเหนือจากถนอมสายตายังช่วยยืดอายุจอประหยัดไฟขึ้น 20%"
    ]
  },
  iron: {
    nameTh: "เตารีดผ้าไฟฟ้า",
    nameEn: "Electric Iron",
    estimatedWatts: 1000,
    wattsRange: "800W - 1,500W",
    typicalDailyHours: 1,
    peakPercent: 30, // mostly done on weekend off-peak hours
    savingTips: [
      "รวบรวมผ้าซักมารีดหนเดียวพร้อมกันจำนวนมากๆ สัปดาห์ละ 1 ครั้ง แทนการหยิบรีดทีละตัวทุกเช้าซึ่งสูญเสียความร้อนอุ่นแผ่นหน้าบ่อยหน",
      "เริ่มรีดจากผ้าที่ใช้ความร้อนต่ำก่อน แล้วจัดผ้าเนื้อบางเบามารีดช่วงท้ายหลังถอดปลั๊กเครื่อง โดยอาศัยความร้อนสะสมที่หน้าเตารีดแบนเรียบ",
      "ไม่พรมน้ำชุ่มฉ่ำลงบนผ้ามากเกินไปเนื่องจากเตารีดต้องดึงกระแสเพิ่มขึ้นผลิตอุณหภูมิไล่ความชื้นเหล่านั้น"
    ]
  },
  kettle: {
    nameTh: "กาต้มน้ำไฟฟ้า",
    nameEn: "Electric Kettle",
    estimatedWatts: 1500,
    wattsRange: "1,200W - 2,000W",
    typicalDailyHours: 0.2,
    peakPercent: 60,
    savingTips: [
      "ต้มน้ำเฉพาะในปริมาณที่เพียงพอต่อความต้องการในแต่ละครั้ง หลีกเลี่ยงต้มน้ำเต็มเหยือกแต่ใช้เพียงแก้วเดียว",
      "ขจัดคราบหินปูนตะกอนที่เกาะรอบแผงทำความร้อนภายในอย่างสมบูรณ์ เพราะคราบสะสมขัดขวางการกระจายความร้อนทำให้น้ำร้อนช้า",
      "เมื่อต้มน้ำเดือดเรียบร้อย ให้ดึงปลั๊กทันทีเพื่อหยุดความร้อนรั่วไหลและการตัดวนซ้ำ"
    ]
  }
};

// Official PEA Solar Rooftop installation options and pricing (peashopping standard packages)
export const PEA_SOLAR_PACKAGES: PEAPackage[] = [
  {
    id: "solar_3kw_1p",
    sizeKw: 3,
    phase: 1,
    priceBath: 139000,
    avgMonthlyYieldUnits: 360,
    desc: "เหมาะสำหรับบ้านพักอาศัยขนาดเล็ก-กลาง มีแอร์ 1-2 ตัว เปิดทำงานช่วงกลางวันเป็นหลัก"
  },
  {
    id: "solar_5kw_1p",
    sizeKw: 5,
    phase: 1,
    priceBath: 179000,
    avgMonthlyYieldUnits: 600,
    desc: "เหมาะสำหรับบ้านเดี่ยวขนาดกลาง มีแอร์ 2-3 ตัว และออฟฟิศขนาดเล็กที่มีภาระการใช้กระแสไฟฟ้าช่วงกลางวันสม่ำเสมอ"
  },
  {
    id: "solar_5kw_3p",
    sizeKw: 5,
    phase: 3,
    priceBath: 199000,
    avgMonthlyYieldUnits: 600,
    desc: "เหมาะสำหรับบ้านหรืออาคารขนาดกลางที่ใช้ระบบไฟฟ้า 3 เฟส มีแอร์ 2-3 ตัว อุปกรณ์ครัว และอุปกรณ์สำนักงาน"
  },
  {
    id: "solar_10kw_3p",
    sizeKw: 10,
    phase: 3,
    priceBath: 312000,
    avgMonthlyYieldUnits: 1200,
    desc: "เหมาะสำหรับบ้านพักอาศัยหลังใหญ่ อาคารพานิชย์ หรือสำนักงานที่มีปริมาณเครื่องปรับอากาศ 4-6 ตัว และเครื่องจักรเบา"
  },
  {
    id: "solar_15kw_3p",
    sizeKw: 15,
    phase: 3,
    priceBath: 439000,
    avgMonthlyYieldUnits: 1800,
    desc: "เหมาะสำหรับสำนักงานใหญ่ คลินิก ร้านค้าเชิงพานิชย์ขนาดกลาง หรือการประกอบปิโตรเลียมที่มีการใช้โหลดไฟกลางวันปริมาณมาก"
  },
  {
    id: "solar_20kw_3p",
    sizeKw: 20,
    phase: 3,
    priceBath: 559000,
    avgMonthlyYieldUnits: 2400,
    desc: "ระดับสูงสุดพานิชย์ขนาดใหญ่ สำนักงานขนาดย่อม โรงงานขนาดเล็ก โกดังสินค้า หรือธุรกิจคาเฟ่-โรงแรมขนาดย่อม"
  }
];

/**
 * Calculates standard progressive block base cost under PEA residential categories (1.1 & 1.2)
 */
export function calculateStandardElectricity(units: number, isSmallScale: boolean): { baseCost: number; serviceFee: number } {
  let baseCost = 0;
  let remaining = units;
  let serviceFee = isSmallScale ? 5.07 : 24.62;

  if (isSmallScale) {
    // Type 1.1: Small household (Load <= 150 units/month)
    const blocks = [
      { limit: 15, rate: 2.3488 },  // 1-15
      { limit: 10, rate: 2.9882 },  // 16-25
      { limit: 10, rate: 3.2405 },  // 26-35
      { limit: 65, rate: 3.6237 },  // 36-100
      { limit: 50, rate: 3.7171 },  // 101-150
      { limit: 250, rate: 4.2218 }, // 151-400
      { limit: Infinity, rate: 4.4217 } // > 400
    ];

    for (const block of blocks) {
      if (remaining <= 0) break;
      const consumed = Math.min(remaining, block.limit);
      baseCost += consumed * block.rate;
      remaining -= consumed;
    }
  } else {
    // Type 1.2: Normal household (Load > 150 units/month)
    const blocks = [
      { limit: 150, rate: 3.2484 }, // 1-150
      { limit: 250, rate: 4.2218 }, // 151-400
      { limit: Infinity, rate: 4.4217 } // > 400
    ];

    for (const block of blocks) {
      if (remaining <= 0) break;
      const consumed = Math.min(remaining, block.limit);
      baseCost += consumed * block.rate;
      remaining -= consumed;
    }
  }

  return { baseCost: parseFloat(baseCost.toFixed(4)), serviceFee };
}

/**
 * Perform comprehensive calculations for regular vs TOU meter comparison and solar advisor
 */
export function performPEACalculations(
  appliances: Appliance[],
  ftRate: number,
  isSmallScale: boolean
): CalculationResult {
  // 1. Compute total daily and monthly units
  let totalDailyUnits = 0;
  let totalPeakUnitsMonthly = 0;
  let totalOffPeakUnitsMonthly = 0;

  for (const app of appliances) {
    // kwh units consumed per day = (watts * hours / 1000) * quantity
    const dailyAppUnits = (app.estimatedWatts * app.typicalDailyHours / 1000) * app.quantity;
    totalDailyUnits += dailyAppUnits;

    const monthlyUnits = dailyAppUnits * 30;
    const peakUnits = monthlyUnits * (app.peakPercent / 100);
    const offPeakUnits = monthlyUnits * (1 - app.peakPercent / 100);

    totalPeakUnitsMonthly += peakUnits;
    totalOffPeakUnitsMonthly += offPeakUnits;
  }

  const totalMonthlyUnits = totalDailyUnits * 30;

  // 2. Standard Meter Billing Calculation
  const stdResult = calculateStandardElectricity(totalMonthlyUnits, isSmallScale);
  const stdBase = stdResult.baseCost;
  const stdFt = totalMonthlyUnits * ftRate;
  const stdVat = (stdBase + stdFt + stdResult.serviceFee) * 0.07;
  const stdTotal = stdBase + stdFt + stdResult.serviceFee + stdVat;

  // 3. TOU Meter Billing Calculation (Type 1.2.2 Residential < 22kV)
  // Peak: 5.2674 Baht/unit, Off-Peak: 2.6295 Baht/unit
  const touPeakRate = 5.2674;
  const touOffPeakRate = 2.6295;
  const touServiceFee = 24.62;

  const touPeakBaseCost = totalPeakUnitsMonthly * touPeakRate;
  const touOffPeakBaseCost = totalOffPeakUnitsMonthly * touOffPeakRate;
  const touBaseTotal = touPeakBaseCost + touOffPeakBaseCost;
  const touFt = totalMonthlyUnits * ftRate;
  const touVat = (touBaseTotal + touFt + touServiceFee) * 0.07;
  const touTotal = touBaseTotal + touFt + touServiceFee + touVat;

  // 4. Solar Cell Recommendation Logic
  // Solar panels generate only during Daytime.
  // Average peak sunshine of Thailand: ~4 hours/day.
  // We recommend a package based on the family's monthly daytime (Peak) power consumption.
  let recommendedSolarPackage: PEAPackage | null = null;
  let solarReductionUnits = 0;
  let solarSavingsBaht = 0;
  let paybackYears = 0;

  // Only recommend solar if monthly usage is somewhat significant (e.g., > 150 kWh/month)
  if (totalMonthlyUnits > 150) {
    // Find the closest package where the monthly solar generation doesn't vastly exceed their daytime load
    const daytimeMonthlyUnits = totalPeakUnitsMonthly;

    // Filter packages that match their consumption level
    // 3kW produces ~360, 5kW ~600, 10kW ~1200, etc.
    let selectedPkg = PEA_SOLAR_PACKAGES[0]; // default to 3kW

    // Find the solar package whose output is closest to daytime usage, but not totally over-producing
    for (const pkg of PEA_SOLAR_PACKAGES) {
      if (daytimeMonthlyUnits >= pkg.avgMonthlyYieldUnits * 0.6) {
        selectedPkg = pkg;
      }
    }

    recommendedSolarPackage = selectedPkg;

    // Solar generation offsets daytime usage
    // Offset amount is min of daytime consumption and solar output
    solarReductionUnits = Math.min(daytimeMonthlyUnits, selectedPkg.avgMonthlyYieldUnits);

    // Calculate money saved. Offsetting Peak daytime units:
    // If standard meter, offset rate is roughly standard average rate (e.g. standardTotalCost / totalMonthlyUnits)
    // If TOU meter, offset rate is 5.2674 + FT!
    // Let's use the average offset rate of standard meter (or TOU Peak if TOU is better)
    const effectiveOffsetRate = Math.min(touPeakRate, (stdBase / totalMonthlyUnits) || 4.2) + ftRate;
    
    // Add 7% VAT savings too
    solarSavingsBaht = (solarReductionUnits * effectiveOffsetRate) * 1.07;

    if (solarSavingsBaht > 0) {
      paybackYears = selectedPkg.priceBath / (solarSavingsBaht * 12);
    }
  }

  return {
    totalUnits: Math.round(totalMonthlyUnits * 100) / 100,
    totalDailyUnits: Math.round(totalDailyUnits * 100) / 100,
    standardBaseCost: Math.round(stdBase * 100) / 100,
    standardFtCost: Math.round(stdFt * 100) / 100,
    standardServiceCharge: stdResult.serviceFee,
    standardVat: Math.round(stdVat * 100) / 100,
    standardTotalCost: Math.round(stdTotal * 100) / 100,
    touPeakUnits: Math.round(totalPeakUnitsMonthly * 100) / 100,
    touOffPeakUnits: Math.round(totalOffPeakUnitsMonthly * 100) / 100,
    touPeakCost: Math.round(touPeakBaseCost * 100) / 100,
    touOffPeakCost: Math.round(touOffPeakBaseCost * 100) / 100,
    touBaseCost: Math.round(touBaseTotal * 100) / 100,
    touFtCost: Math.round(touFt * 100) / 100,
    touServiceCharge: touServiceFee,
    touVat: Math.round(touVat * 100) / 100,
    touTotalCost: Math.round(touTotal * 100) / 100,
    recommendedSolarPackage,
    solarReductionUnits: Math.round(solarReductionUnits),
    solarSavingsBaht: Math.round(solarSavingsBaht * 100) / 100,
    paybackYears: Math.round(paybackYears * 10) / 10
  };
}
