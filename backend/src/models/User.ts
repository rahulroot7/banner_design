import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string;
  phone: string;
  role: 'super_admin' | 'operator' | 'customer';
  roleLabel?: string;
  businessName?: string;
  gstin?: string;
  avatar?: string;
  savedAddresses: Array<{
    fullName: string;
    phoneNumber: string;
    alternatePhone?: string;
    addressLine: string;
    landmark?: string;
    city: string;
    district: string;
    state: string;
    pincode: string;
    isStorePickup: boolean;
  }>;
  status: 'active' | 'blocked';
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: false },
    phone: { type: String, required: true, trim: true },
    role: {
      type: String,
      enum: ['super_admin', 'operator', 'customer'],
      default: 'customer'
    },
    roleLabel: { type: String, default: 'Customer' },
    businessName: { type: String, trim: true },
    gstin: { type: String, trim: true, uppercase: true },
    avatar: { type: String },
    savedAddresses: [
      {
        fullName: { type: String, required: true },
        phoneNumber: { type: String, required: true },
        alternatePhone: { type: String },
        addressLine: { type: String, required: true },
        landmark: { type: String },
        city: { type: String, required: true, default: 'Kushinagar' },
        district: { type: String, required: true, default: 'Kushinagar' },
        state: { type: String, required: true, default: 'Uttar Pradesh' },
        pincode: { type: String, required: true, default: '274402' },
        isStorePickup: { type: Boolean, default: false }
      }
    ],
    status: { type: String, enum: ['active', 'blocked'], default: 'active' }
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>('User', UserSchema);
