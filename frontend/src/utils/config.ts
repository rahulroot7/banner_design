// Business Configuration for Purvanchal Flex & Digital Prints
// Located in Kushinagar, Uttar Pradesh, India

export const BUSINESS_CONFIG = {
  name: "Purvanchal Flex & Digital Prints",
  shortName: "Kushinagar Flex",
  tagline: "Create Your Banner. Print It. Get It Delivered.",
  subheading: "Design your own flex banners online with easy tools, professional printing and reliable delivery across Uttar Pradesh.",
  brandColor: "#0B2545",
  secondaryColor: "#FF6B35",
  
  contact: {
    phone: "+91 98765 43210",
    phoneSecondary: "+91 98765 43211",
    whatsapp: "+919876543210",
    whatsappDisplay: "+91 98765 43210",
    email: "orders@kushinagarflex.in",
    supportEmail: "support@kushinagarflex.in",
  },

  location: {
    addressLine1: "Near Buddha Post Office, Kasia - Gorakhpur Road",
    addressLine2: "Main Market, Kasia",
    city: "Kushinagar",
    district: "Kushinagar",
    state: "Uttar Pradesh",
    pincode: "274402",
    country: "India",
    googleMapsEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d113941.53036660144!2d83.83446864197994!3d26.74438343745263!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3993e147eb8f1ef9%3A0x6b81ef19c328dbf1!2sKushinagar%2C%20Uttar%20Pradesh!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin",
    landmarks: "Opposite Town Club, 500m from Kasia Bus Stand"
  },

  timings: {
    weekdays: "9:00 AM – 9:00 PM",
    sunday: "10:00 AM – 6:00 PM",
    supportHours: "24/7 WhatsApp Assistance"
  },

  businessDetails: {
    gstin: "09AAECP1234F1Z5",
    msmeRegistration: "UDYAM-UP-45-0012345",
    establishedYear: "2016",
    productionCapacity: "25,000+ sq. ft. / day",
    machinery: "Japanese Konica Minolta 512i & Starfire High Speed 1440 DPI Solvents",
    coverageAreas: [
      "Kushinagar (Kasia, Padrauna, Hata, Tamkuhi Raj, Fazilnagar, Seorahi)",
      "Deoria & Salempur",
      "Gorakhpur & Maharajganj",
      "Gopalganj & Siwan (Bihar Border)",
      "Express Courier to entire Uttar Pradesh & Bihar"
    ]
  },

  features: [
    { title: "Direct Factory Pricing", desc: "No middleman commissions. Heavy duty flex starting from just ₹8 / sq.ft." },
    { title: "1440 DPI Ultra HD Prints", desc: "Japanese Konica Minolta heads deliver crisp Hindi & English typography." },
    { title: "Same-Day Dispatch", desc: "Orders placed before 2 PM dispatched same evening for local delivery." },
    { title: "Weatherproof Star Flex", desc: "UV coated, water resistant, windproof media with nickel eyelets." }
  ],

  pricingRates: {
    baseFlexPerSqFt: 9, // ₹9/sq.ft for normal flex
    starFlexPerSqFt: 15, // ₹15/sq.ft for heavy star flex
    backlitFlexPerSqFt: 28, // ₹28/sq.ft for light board flex
    blackoutFlexPerSqFt: 22,
    eyeletsPerPiece: 2, // ₹2 per eyelet (grommet)
    hemmingPerRunningFt: 3,
    gstRatePercent: 18,
    standardShippingFee: 99,
    freeShippingThreshold: 999
  }
};

export const getWhatsAppOrderLink = (message?: string) => {
  const defaultText = `Hello Kushinagar Flex Team, I am inquiring about online banner printing and design services.`;
  return `https://wa.me/${BUSINESS_CONFIG.contact.whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message || defaultText)}`;
};
