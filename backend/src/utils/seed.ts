import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { User } from '../models/User.js';
import { Product } from '../models/Product.js';
import { Template } from '../models/Template.js';
import { Gallery } from '../models/Gallery.js';
import { Order } from '../models/Order.js';
import { Setting } from '../models/Setting.js';

dotenv.config();

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/purvanchal_flex';

async function seedAdminOnly() {
  console.log(`[Clean Seeder] Connecting to MongoDB: ${uri}`);
  await mongoose.connect(uri);

  console.log('[Clean Seeder] Clearing existing data (Orders, Templates, Gallery, Customers)...');
  await Promise.all([
    User.deleteMany({}),
    Template.deleteMany({}), // Blank for user to add via admin
    Gallery.deleteMany({}),  // Blank for user to add via admin
    Order.deleteMany({}),    // Blank: 0 orders to start fresh
    Product.deleteMany({}),
    Setting.deleteMany({})
  ]);

  console.log('[Clean Seeder] Creating Workshop Admin User...');
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash('admin123', salt);

  const admin = await User.create({
    name: 'Workshop Admin',
    email: 'admin@kushinagarflex.in',
    password: hashedPassword,
    phone: '+91 98765 43210',
    role: 'super_admin',
    roleLabel: 'Workshop Owner / Super Admin',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=200&q=80',
    status: 'active'
  });

  console.log(`[Clean Seeder] Admin user created: ${admin.email}`);

  console.log('[Clean Seeder] Initializing Base Product Catalog...');
  await Product.create([
    {
      title: 'Custom Flex Banner Printing',
      slug: 'custom-flex-banner-printing',
      categoryId: 'flex-banner-printing',
      categoryName: 'Flex Banner Printing',
      shortDescription: 'Heavy-duty 240-320 GSM flex banner for shop signboards, hoardings, weddings, and events.',
      longDescription: 'High durability outdoor flex media printed with eco-solvent weatherproof inks. Suitable for harsh outdoor weather with UV and rain resistance.',
      startingPrice: 18,
      startingPriceUnit: 'per sq.ft',
      defaultDimension: { width: 4, height: 3, unit: 'ft', aspectRatio: 4 / 3 },
      dimensionPresets: [
        { id: 'dim-2x3', label: '2 × 3 ft', width: 2, height: 3, unit: 'ft' },
        { id: 'dim-3x4', label: '3 × 4 ft', width: 3, height: 4, unit: 'ft' },
        { id: 'dim-4x6', label: '4 × 6 ft', width: 4, height: 6, unit: 'ft', popular: true },
        { id: 'dim-4x8', label: '4 × 8 ft', width: 4, height: 8, unit: 'ft', popular: true },
        { id: 'dim-6x10', label: '6 × 10 ft', width: 6, height: 10, unit: 'ft' }
      ],
      materialOptions: [
        {
          id: 'normal-240',
          name: 'Normal Flex (240 GSM)',
          gsm: '240 GSM',
          pricePerSqFt: 18,
          description: 'Standard event flex banner',
          outdoorLifespan: '6 to 12 months'
        },
        {
          id: 'star-320',
          name: 'Star Flex Banner (320 GSM)',
          gsm: '320 GSM',
          pricePerSqFt: 28,
          description: 'High gloss heavy vinyl with vibrant inks',
          badge: 'Most Popular',
          outdoorLifespan: '1 to 2 years'
        },
        {
          id: 'backlit-450',
          name: 'Backlit Translucent Flex (450 GSM)',
          gsm: '450 GSM',
          pricePerSqFt: 55,
          description: 'Engineered for glow signboards and lightboxes',
          outdoorLifespan: '2 to 3 years'
        }
      ],
      qualityOptions: [
        {
          id: 'std-720',
          name: 'Standard Commercial Print (720 DPI)',
          dpi: 720,
          multiplier: 1.0,
          description: 'Fast drying outdoor ink suitable for viewing from 5+ feet'
        },
        {
          id: 'hd-1440',
          name: 'Ultra HD Photo Print (1440 DPI)',
          dpi: 1440,
          multiplier: 1.25,
          description: 'Razor sharp text, smooth gradients & true skin tone matching'
        }
      ],
      finishingOptions: [
        {
          id: 'corner-eyelets',
          name: 'Nickel Eyelets (Grommets)',
          pricePerUnit: 20,
          description: 'Rust-proof nickel grommets on all 4 corners',
          defaultChecked: true
        },
        {
          id: 'edge-hemming',
          name: 'Reinforced Edge Hemming',
          pricePerUnit: 30,
          description: 'Thermal double-fold borders'
        },
        {
          id: 'pole-pockets',
          name: 'Top & Bottom Pole Pockets',
          pricePerUnit: 40,
          description: 'Loops for bamboo or metal pipe mounting'
        }
      ],
      features: ['Heavy Duty 240-450 GSM', 'Waterproof & UV Stable', 'Nickel Eyelets', 'Fast Kushinagar same-day dispatch'],
      specs: [
        { label: 'Print Resolution', value: '720 DPI to 1440 DPI High Definition' },
        { label: 'Origin', value: 'Kushinagar, Uttar Pradesh' }
      ],
      images: ['https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=800&q=80'],
      isPopular: true,
      isDesignable: true,
      isActive: true
    },
    {
      title: 'Roll-Up Standee with Luxury Aluminium Base',
      slug: 'rollup-standee-luxury-aluminium',
      categoryId: 'standee-printing',
      categoryName: 'Standee Printing',
      shortDescription: 'Portable 6x2.5 ft & 6x3 ft retractable roll-up banner standee with carrying bag for expos and clinics.',
      longDescription: 'Professional portable roll-up standees featuring high-grade anodized aluminium base with double support legs.',
      startingPrice: 850,
      startingPriceUnit: 'complete set with stand',
      defaultDimension: { width: 2.5, height: 6, unit: 'ft', aspectRatio: 2.5 / 6 },
      dimensionPresets: [
        { id: 'standee-2.5x6', label: '2.5 × 6 ft (Standard)', width: 2.5, height: 6, unit: 'ft', popular: true },
        { id: 'standee-3x6', label: '3 × 6 ft (Wide)', width: 3, height: 6, unit: 'ft' }
      ],
      materialOptions: [
        {
          id: 'greyback-380',
          name: 'Non-Tearable Greyback Matte (380 GSM)',
          gsm: '380 GSM',
          pricePerSqFt: 40,
          description: 'Anti-curl matte finish with high opacity',
          outdoorLifespan: '2 to 3 years'
        }
      ],
      qualityOptions: [
        {
          id: 'hd-1440',
          name: 'Ultra HD Photo Print (1440 DPI)',
          dpi: 1440,
          multiplier: 1.0,
          description: 'Crisp micro-text for reading up close'
        }
      ],
      finishingOptions: [],
      features: ['Anodized Aluminium base', 'Anti-curl greyback banner', 'Padded nylon carry bag'],
      specs: [{ label: 'Assembly Time', value: '30 seconds without tools' }],
      images: ['https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80'],
      isPopular: true,
      isDesignable: true,
      isActive: true
    }
  ]);

  console.log('[Clean Seeder] Initializing Default Workshop Settings...');
  await Setting.create({
    name: 'Purvanchal Flex & Digital Prints',
    shortName: 'Kushinagar Flex',
    tagline: 'Create Your Banner. Print It. Get It Delivered.',
    phone: '+91 98765 43210',
    whatsapp: '+919876543210',
    email: 'orders@kushinagarflex.in',
    address: {
      street: 'Near Buddha Post Office, Kasia Road',
      city: 'Kushinagar',
      district: 'Kushinagar',
      state: 'Uttar Pradesh',
      pincode: '274402',
      country: 'India',
      landmark: 'Opposite State Bank of India, Kasia Branch'
    },
    gstin: '09AAACP1234F1Z5',
    pricing: {
      baseRatePerSqFt: 18,
      starFlexRatePerSqFt: 28,
      backlitRatePerSqFt: 55,
      vinylRatePerSqFt: 35,
      minimumOrderAmount: 150,
      gstPercentage: 18
    },
    upi: {
      vpa: 'kushinagarflex@upi',
      merchantName: 'Purvanchal Flex Prints'
    }
  });

  console.log('----------------------------------------------------');
  console.log('✅ DATABASE RESET COMPLETE!');
  console.log('📁 Templates: 0 (Blank - Ready for Admin to upload)');
  console.log('📁 Gallery:   0 (Blank - Ready for Admin to upload)');
  console.log('📁 Orders:    0 (Blank - Ready for Customer orders)');
  console.log('🔑 Admin Login Credentials:');
  console.log('   Email:    admin@kushinagarflex.in');
  console.log('   Password: admin123');
  console.log('----------------------------------------------------');

  await mongoose.disconnect();
}

seedAdminOnly().catch((err) => {
  console.error('[Clean Seeder Error]:', err);
  process.exit(1);
});
