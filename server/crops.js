// Baseline price per kg, in rupees. An auction cannot start below baseline x quantity.
// These are sample figures. The report says farmer unions and the government would set them.
export const CROPS = {
  wheat: 23,
  rice: 22,
  maize: 20,
  potato: 12,
  onion: 15,
  tomato: 14,
  banana: 18,
  mango: 50,
  grapes: 45,
};

// Share of the winning bid that AgroBid keeps. Paid by the farmer, shown before they list.
export const FEE_RATE = 0.02;

export const minStartPrice = (crop, quantityKg) => CROPS[crop] * quantityKg;
export const feeFor = (amount) => Math.round(amount * FEE_RATE);
