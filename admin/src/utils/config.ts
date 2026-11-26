import { ShopSettings } from '../types';

export const DEFAULT_SHOP_SETTINGS: ShopSettings = {
  name: "Purvanchal Flex & Digital Prints",
  shortName: "Kushinagar Flex",
  tagline: "Create Your Banner. Print It. Get It Delivered.",
  phone: "+91 98765 43210",
  whatsapp: "+919876543210",
  email: "orders@kushinagarflex.in",
  address: {
    street: "Near Buddha Post Office, Kasia Road",
    city: "Kushinagar",
    district: "Kushinagar",
    state: "Uttar Pradesh",
    pincode: "274402",
    country: "India",
    landmark: "Opposite State Bank of India, Kasia Branch"
  },
  gstin: "09AAACP1234F1Z5",
  pricing: {
    baseRatePerSqFt: 18,
    starFlexRatePerSqFt: 28,
    backlitRatePerSqFt: 55,
    vinylRatePerSqFt: 35,
    minimumOrderAmount: 150,
    gstPercentage: 18
  },
  upi: {
    vpa: "kushinagarflex@upi",
    merchantName: "Purvanchal Flex Prints"
  },
  notifications: {
    whatsappOrderAlerts: true,
    emailAlerts: true,
    soundAlerts: true
  }
};
