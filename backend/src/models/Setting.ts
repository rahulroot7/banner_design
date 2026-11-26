import mongoose, { Schema, Document } from 'mongoose';

export interface ISetting extends Document {
  name: string;
  shortName: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: {
    street: string;
    city: string;
    district: string;
    state: string;
    pincode: string;
    country: string;
    landmark: string;
  };
  gstin: string;
  pricing: {
    baseRatePerSqFt: number;
    starFlexRatePerSqFt: number;
    backlitRatePerSqFt: number;
    vinylRatePerSqFt: number;
    minimumOrderAmount: number;
    gstPercentage: number;
  };
  upi: {
    vpa: string;
    merchantName: string;
  };
  notifications: {
    whatsappOrderAlerts: boolean;
    emailAlerts: boolean;
    soundAlerts: boolean;
  };
}

const SettingSchema = new Schema<ISetting>(
  {
    name: { type: String, default: 'Purvanchal Flex & Digital Prints' },
    shortName: { type: String, default: 'Kushinagar Flex' },
    tagline: { type: String, default: 'Create Your Banner. Print It. Get It Delivered.' },
    phone: { type: String, default: '+91 98765 43210' },
    whatsapp: { type: String, default: '+919876543210' },
    email: { type: String, default: 'orders@kushinagarflex.in' },
    address: {
      street: { type: String, default: 'Near Buddha Post Office, Kasia Road' },
      city: { type: String, default: 'Kushinagar' },
      district: { type: String, default: 'Kushinagar' },
      state: { type: String, default: 'Uttar Pradesh' },
      pincode: { type: String, default: '274402' },
      country: { type: String, default: 'India' },
      landmark: { type: String, default: 'Opposite State Bank of India, Kasia Branch' }
    },
    gstin: { type: String, default: '09AAACP1234F1Z5' },
    pricing: {
      baseRatePerSqFt: { type: Number, default: 18 },
      starFlexRatePerSqFt: { type: Number, default: 28 },
      backlitRatePerSqFt: { type: Number, default: 55 },
      vinylRatePerSqFt: { type: Number, default: 35 },
      minimumOrderAmount: { type: Number, default: 150 },
      gstPercentage: { type: Number, default: 18 }
    },
    upi: {
      vpa: { type: String, default: 'kushinagarflex@upi' },
      merchantName: { type: String, default: 'Purvanchal Flex Prints' }
    },
    notifications: {
      whatsappOrderAlerts: { type: Boolean, default: true },
      emailAlerts: { type: Boolean, default: true },
      soundAlerts: { type: Boolean, default: true }
    }
  },
  { timestamps: true }
);

export const Setting = mongoose.model<ISetting>('Setting', SettingSchema);
