import { BannerDimension, MaterialOption, QualityOption, FinishingOption } from '../types';
import { BUSINESS_CONFIG } from './config';

/**
 * Converts any dimension to square feet for Indian flex printing standard calculations
 */
export const calculateAreaInSqFt = (dimensions: BannerDimension): number => {
  const { width, height, unit } = dimensions;
  if (!width || !height || width <= 0 || height <= 0) return 0;

  switch (unit) {
    case 'ft':
      return Number((width * height).toFixed(2));
    case 'in':
      return Number(((width * height) / 144).toFixed(2));
    case 'cm':
      return Number(((width * height) / 929.0304).toFixed(2));
    default:
      return Number((width * height).toFixed(2));
  }
};

/**
 * Converts dimension to linear perimeter in feet (useful for hemming or border eyelets)
 */
export const calculatePerimeterInFeet = (dimensions: BannerDimension): number => {
  const { width, height, unit } = dimensions;
  let wInFeet = width;
  let hInFeet = height;

  if (unit === 'in') {
    wInFeet = width / 12;
    hInFeet = height / 12;
  } else if (unit === 'cm') {
    wInFeet = width / 30.48;
    hInFeet = height / 30.48;
  }

  return Number((2 * (wInFeet + hInFeet)).toFixed(2));
};

export interface PricingBreakdown {
  areaSqFt: number;
  materialCostPerSqFt: number;
  baseMaterialTotal: number;
  qualityMultiplier: number;
  printCostTotal: number;
  finishingTotal: number;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  volumeDiscountPercent: number;
  volumeDiscountAmount: number;
  subtotalAfterDiscount: number;
  gstPercent: number;
  gstAmount: number;
  shippingFee: number;
  estimatedGrandTotal: number;
}

/**
 * Dynamic flex banner and print pricing engine
 * Transparently calculates exact item costs with volume discounts and GST
 */
export const calculateBannerPrice = (
  dimensions: BannerDimension,
  material: MaterialOption,
  quality: QualityOption,
  finishings: FinishingOption[],
  quantity: number = 1
): PricingBreakdown => {
  const areaSqFt = Math.max(1, calculateAreaInSqFt(dimensions)); // minimum 1 sq ft billing
  const perimeterFt = calculatePerimeterInFeet(dimensions);

  const materialCostPerSqFt = material.pricePerSqFt;
  const baseMaterialTotal = areaSqFt * materialCostPerSqFt;
  
  // Print quality multiplier (e.g. 1.0 for 720DPI, 1.25 for 1440DPI HD)
  const qualityMultiplier = quality.multiplier || 1;
  const printCostTotal = baseMaterialTotal * qualityMultiplier;

  // Calculate finishing additions (e.g. eyelets or hemming per linear foot)
  let finishingTotal = 0;
  finishings.forEach((opt) => {
    if (opt.isPerLinearFt) {
      finishingTotal += perimeterFt * opt.pricePerUnit;
    } else {
      finishingTotal += opt.pricePerUnit;
    }
  });

  const unitPrice = Math.max(49, Math.round(printCostTotal + finishingTotal));
  const subtotal = unitPrice * quantity;

  // Volume discount tiers for Indian bulk printing & election orders
  let volumeDiscountPercent = 0;
  if (quantity >= 50) {
    volumeDiscountPercent = 20; // 20% off for 50+ banners
  } else if (quantity >= 20) {
    volumeDiscountPercent = 15; // 15% off for 20+ banners
  } else if (quantity >= 5) {
    volumeDiscountPercent = 10; // 10% off for 5+ banners
  }

  const volumeDiscountAmount = Math.round((subtotal * volumeDiscountPercent) / 100);
  const subtotalAfterDiscount = subtotal - volumeDiscountAmount;

  const gstPercent = BUSINESS_CONFIG.pricingRates.gstRatePercent;
  const gstAmount = Math.round((subtotalAfterDiscount * gstPercent) / 100);

  const shippingFee = subtotalAfterDiscount >= BUSINESS_CONFIG.pricingRates.freeShippingThreshold ? 0 : BUSINESS_CONFIG.pricingRates.standardShippingFee;
  const estimatedGrandTotal = subtotalAfterDiscount + gstAmount + shippingFee;

  return {
    areaSqFt,
    materialCostPerSqFt,
    baseMaterialTotal: Math.round(baseMaterialTotal),
    qualityMultiplier,
    printCostTotal: Math.round(printCostTotal),
    finishingTotal: Math.round(finishingTotal),
    unitPrice,
    quantity,
    subtotal,
    volumeDiscountPercent,
    volumeDiscountAmount,
    subtotalAfterDiscount,
    gstPercent,
    gstAmount,
    shippingFee,
    estimatedGrandTotal
  };
};

/**
 * Format currency in Indian Rupees format (₹ 1,23,456)
 */
export const formatINR = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};
