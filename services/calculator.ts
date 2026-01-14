import { CowParameters, Nutrients, RationItem, FeedIngredient } from '../types';

export const calculateRequirements = (params: CowParameters): Nutrients => {
  const weight = parseFloat(params.weight) || 0;
  const daysInMilk = parseFloat(params.daysInMilk) || 0;
  const isHeifer = params.lactationNumber === 0;

  let me = 0;
  let cp = 0;
  let ca = 0;
  let p = 0;

  const w075 = Math.pow(weight, 0.75);

  // 1. Maintenance (NRC 2021 Adaptation) - Common for all
  let meMaintCoeff = 0.14; 
  if (params.breed === 'jersey') meMaintCoeff *= 1.15;
  if (params.environment === 'heat_mild') meMaintCoeff *= 1.10; 
  else if (params.environment === 'heat_severe') meMaintCoeff *= 1.25; 
  else if (params.environment === 'cold') meMaintCoeff *= 1.15; 

  let activityFactor = 1.0;
  if (params.grazing === 'flat') activityFactor = 1.15;
  else if (params.grazing === 'hilly') activityFactor = 1.30;
  
  const meMaint = (meMaintCoeff * w075) * activityFactor;
  const cpMaint = (4.1 * w075) * activityFactor; 
  const caMaint = 0.0154 * weight;
  const pMaint = 0.0125 * weight;

  me += meMaint;
  cp += cpMaint;
  ca += caMaint;
  p += pMaint;

  // 2. Pregnancy (Common for all)
  if (params.pregnancyMonth > 6) {
    const pregFactor = (params.pregnancyMonth - 6);
    me += 1.8 * pregFactor; 
    cp += 110 * pregFactor;
    ca += 10 * pregFactor;
    p += 6 * pregFactor;
  }
  
  let growthRateToUse = params.growthRate;

  if (isHeifer) {
    // --- HEIFER CALCULATION ---
    if (growthRateToUse > 0) {
       me += 5 * growthRateToUse; 
       cp += 300 * growthRateToUse;
       ca += 25 * growthRateToUse;
       p += 15 * growthRateToUse;
    }

    const predictedDmi = weight > 0 ? weight * 0.022 : 0; // Approx 2.2% of BW for DMI

    const estimatedDMI = predictedDmi > 0 ? predictedDmi : 0;
    const ndfReq = estimatedDMI * 1000 * 0.35; // Heifers need sufficient fiber
    const adfReq = estimatedDMI * 1000 * 0.23;
    const starchMax = estimatedDMI * 1000 * 0.22; // Lower starch to avoid issues
    const sugarReq = estimatedDMI * 1000 * 0.05;

    return {
      me: parseFloat(me.toFixed(2)),
      cp: Math.round(cp),
      ca: Math.round(ca),
      p: Math.round(p),
      ndf: Math.round(ndfReq),
      adf: Math.round(adfReq),
      starch: Math.round(starchMax),
      sugar: Math.round(sugarReq),
      predictedDmi: parseFloat(estimatedDMI.toFixed(1))
    };

  } else {
    // --- LACTATING COW CALCULATION ---
    const milkProduction = parseFloat(params.milkProduction) || 0;
    const fatPercentage = parseFloat(params.fatPercentage) || 0;
    const proteinPercentage = parseFloat(params.proteinPercentage) || 0;

    // 3. Milk Production
    const nelPerKgMilk = 0.36 + (0.096 * fatPercentage);
    const mePerKgMilk = nelPerKgMilk / 0.64; 
    me += milkProduction * mePerKgMilk;
    cp += milkProduction * 90; 
    ca += milkProduction * 1.22;
    p += milkProduction * 0.9;

    // 4. Growth for Lactating Cows
    if (growthRateToUse === 0) {
        if (params.lactationNumber === 1) growthRateToUse = 0.5;
        if (params.lactationNumber === 2) growthRateToUse = 0.2;
    }
    if (growthRateToUse > 0) {
       me += 5 * growthRateToUse; 
       cp += 300 * growthRateToUse;
       ca += 25 * growthRateToUse;
       p += 15 * growthRateToUse;
    }

    // 5. Body Condition Change
    if (params.bcsChange > 0) {
        me += 6.0 * params.bcsChange; 
        cp += 60 * params.bcsChange; 
    } else if (params.bcsChange < 0) {
        me += 4.9 * params.bcsChange; 
    }

    // DMI Calculation for Lactating Cows
    const milkKg = milkProduction;
    const fatKg = milkKg * (fatPercentage / 100);
    const proteinKg = milkKg * (proteinPercentage / 100);
    const ecm = (0.327 * milkKg) + (12.95 * fatKg) + (7.2 * proteinKg);
    const wol = daysInMilk / 7;
    let predictedDmi = 3.75 + (0.012 * weight) + (0.285 * ecm);
    if (params.lactationNumber === 1) predictedDmi *= 0.94;
    const lagFactor = 1 - Math.exp(-0.192 * (wol + 3.67));
    predictedDmi *= lagFactor;
    if (params.environment === 'heat_mild') predictedDmi *= 0.92;
    if (params.environment === 'heat_severe') predictedDmi *= 0.85;

    const estimatedDMI = predictedDmi > 0 ? predictedDmi : 0;
    
    // Dynamic starch and sugar targets based on lactation stage.
    // Higher starch in early lactation supports high energy demand.
    // Lower starch in late lactation prevents excessive fattening.
    let starchPercent = 0.25; // Default for mid-lactation (100-200 DIM)
    if (daysInMilk > 0 && daysInMilk < 100) {
        starchPercent = 0.27; // Early lactation
    } else if (daysInMilk > 200) {
        starchPercent = 0.22; // Late lactation
    }

    // Sugar is targeted at 6% of DMI for readily available energy.
    const sugarPercent = 0.06;

    const ndfReq = estimatedDMI * 1000 * 0.30;
    const adfReq = estimatedDMI * 1000 * 0.21;
    const starchMax = estimatedDMI * 1000 * starchPercent;
    const sugarReq = estimatedDMI * 1000 * sugarPercent;

    return {
      me: parseFloat(me.toFixed(2)),
      cp: Math.round(cp),
      ca: Math.round(ca),
      p: Math.round(p),
      ndf: Math.round(ndfReq),
      adf: Math.round(adfReq),
      starch: Math.round(starchMax), 
      sugar: Math.round(sugarReq),
      predictedDmi: parseFloat(estimatedDMI.toFixed(1))
    };
  }
};

export const calculateSupplied = (
  concentrateMix: RationItem[], 
  concentrateAmountFed: string, 
  forages: RationItem[],
  feedDatabase: FeedIngredient[],
  mixBasis: 'asFed' | 'dm'
): Nutrients & { 
    totalDM: number;
    concentrateAnalysis: Nutrients;
    rationStructure: { concentrateDM: number; forageDM: number; concentratePercent: number; foragePercent: number }
} => {
  
  let totalME = 0;
  let totalCP = 0;
  let totalCa = 0;
  let totalP = 0;
  let totalStarch = 0;
  let totalSugar = 0;
  let totalNDF = 0;
  let totalADF = 0;
  let totalDM = 0;

  let concentrateDM = 0;
  let forageDM = 0;
  
  const parsedConcentrateAmountFed = parseFloat(concentrateAmountFed) || 0;

  // 1. Calculate Concentrate Mix Analysis (per 1kg of AS FED mix)
  // First, convert mix to As Fed basis if it's formulated on DM basis
  let asFedConcentrateMix = concentrateMix;
  const initialTotalParts = concentrateMix.reduce((acc, item) => acc + (parseFloat(item.amount) || 0), 0);

  if (mixBasis === 'dm' && initialTotalParts > 0) {
      asFedConcentrateMix = concentrateMix.map(item => {
          const feed = feedDatabase.find(f => f.id === item.ingredientId);
          if (!feed || feed.dm === 0) return { ...item, amount: '0' };
          const asFedAmount = (parseFloat(item.amount) || 0) / (feed.dm / 100);
          return { ...item, amount: String(asFedAmount) };
      });
  }
  
  const totalParts = asFedConcentrateMix.reduce((acc, item) => acc + (parseFloat(item.amount) || 0), 0);
  
  let mixME = 0, mixCP = 0, mixCa = 0, mixP = 0, mixStarch = 0, mixSugar = 0, mixNDF = 0, mixADF = 0;

  if (totalParts > 0) {
    asFedConcentrateMix.forEach(item => {
        const feed = feedDatabase.find(f => f.id === item.ingredientId);
        if (feed) {
            const itemAmount = parseFloat(item.amount) || 0;
            const ratio = itemAmount / totalParts; // ratio on as-fed basis
            const dmFactor = feed.dm / 100;
            
            mixME += (feed.me * dmFactor) * ratio;
            mixCP += (feed.cp * 10 * dmFactor) * ratio;
            mixCa += (feed.ca * 10 * dmFactor) * ratio;
            mixP += (feed.p * 10 * dmFactor) * ratio;
            mixStarch += (feed.starch * 10 * dmFactor) * ratio;
            mixSugar += (feed.sugar * 10 * dmFactor) * ratio;
            mixNDF += (feed.ndf * 10 * dmFactor) * ratio;
            mixADF += (feed.adf * 10 * dmFactor) * ratio;
        }
    });
  }

  const concAnalysis = { me: mixME, cp: mixCP, ca: mixCa, p: mixP, starch: mixStarch, sugar: mixSugar, ndf: mixNDF, adf: mixADF };

  // 2. Add Concentrate Supplied to Total
  totalME += mixME * parsedConcentrateAmountFed;
  totalCP += mixCP * parsedConcentrateAmountFed;
  totalCa += mixCa * parsedConcentrateAmountFed;
  totalP += mixP * parsedConcentrateAmountFed;
  totalStarch += mixStarch * parsedConcentrateAmountFed;
  totalSugar += mixSugar * parsedConcentrateAmountFed;
  totalNDF += mixNDF * parsedConcentrateAmountFed;
  totalADF += mixADF * parsedConcentrateAmountFed;
  
  const mixDMRatio = asFedConcentrateMix.reduce((acc, item) => {
      const feed = feedDatabase.find(f => f.id === item.ingredientId);
      const itemAmount = parseFloat(item.amount) || 0;
      const ratio = totalParts > 0 ? itemAmount / totalParts : 0;
      return acc + (feed ? (feed.dm / 100) * ratio : 0);
  }, 0);
  
  const concDMTotal = mixDMRatio * parsedConcentrateAmountFed;
  concentrateDM += concDMTotal;
  totalDM += concDMTotal;

  // 3. Add Forages
  forages.forEach(item => {
      const feed = feedDatabase.find(f => f.id === item.ingredientId);
      const itemAmount = parseFloat(item.amount) || 0;
      if (feed && itemAmount > 0) {
          const dmFactor = feed.dm / 100;
          const kgDM = itemAmount * dmFactor;
          
          totalME += feed.me * kgDM;
          totalCP += feed.cp * 10 * kgDM;
          totalCa += feed.ca * 10 * kgDM;
          totalP += feed.p * 10 * kgDM;
          
          // Add new nutrients
          totalStarch += feed.starch * 10 * kgDM;
          totalSugar += feed.sugar * 10 * kgDM;
          totalNDF += feed.ndf * 10 * kgDM;
          totalADF += feed.adf * 10 * kgDM;

          forageDM += kgDM;
          totalDM += kgDM;
      }
  });

  const concentratePercent = totalDM > 0 ? (concentrateDM / totalDM) * 100 : 0;
  const foragePercent = totalDM > 0 ? (forageDM / totalDM) * 100 : 0;

  return {
    me: parseFloat(totalME.toFixed(2)),
    cp: Math.round(totalCP),
    ca: Math.round(totalCa),
    p: Math.round(totalP),
    starch: Math.round(totalStarch),
    sugar: Math.round(totalSugar),
    ndf: Math.round(totalNDF),
    adf: Math.round(totalADF),
    totalDM: parseFloat(totalDM.toFixed(2)),
    concentrateAnalysis: {
        me: parseFloat(mixME.toFixed(2)),
        cp: Math.round(mixCP),
        ca: Math.round(mixCa),
        p: Math.round(mixP),
        starch: Math.round(mixStarch),
        sugar: Math.round(mixSugar),
        ndf: Math.round(mixNDF),
        adf: Math.round(mixADF)
    },
    rationStructure: {
        concentrateDM: parseFloat(concentrateDM.toFixed(2)),
        forageDM: parseFloat(forageDM.toFixed(2)),
        concentratePercent: parseFloat(concentratePercent.toFixed(1)),
        foragePercent: parseFloat(foragePercent.toFixed(1))
    }
  };
};