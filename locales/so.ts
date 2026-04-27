// Somali translations - default language

export interface Translations {
  topBar: { welcome: string; guest: string };
  nav: {
    home: string;
    weather: string;
    postAd: string;
    marketplace: string;
    marketplaceCars: string;
    marketplaceHouses: string;
    marketplaceLand: string;
    marketplaceOther: string;
    jobs: string;
    findJob: string;
    findEmployee: string;
  };
  user: {
    dashboard: string;
    adminPanel: string;
    signOut: string;
    signIn: string;
  };
  profile: { notMember: string; loadError: string };
  footer: {
    description: string;
    marketplace: string;
    contactUs: string;
    safetyTips: string;
    safetyTip1: string;
    safetyTip2: string;
    safetyTip3: string;
    aboutUs: string;
    terms: string;
    privacy: string;
    rights: string;
  };
  form: {
    listingType: string;
    title: string;
    city: string;
    price: string;
    sellRent: string;
    forSale: string;
    forRent: string;
    wanted: string;
    carName: string;
    model: string;
    year: string;
    mileageKm: string;
    condition: string;
    conditionNew: string;
    conditionUsed: string;
    fuelType: string;
    petrol: string;
    diesel: string;
    electric: string;
    hybrid: string;
    transmission: string;
    manual: string;
    automatic: string;
    propertyType: string;
    villa: string;
    apartment: string;
    houseType: string;
    studio: string;
    rooms: string;
    bathrooms: string;
    areaSqm: string;
    landType: string;
    residential: string;
    commercial: string;
    agricultural: string;
    industrial: string;
    locationDetails: string;
    name: string;
    mobile: string;
    contactEmail: string;
    description: string;
    descriptionOther: string;
    images: string;
    pasteImageUrl: string;
    addUrl: string;
    uploadHint: string;
    submit: string;
    update: string;
    cancelEdit: string;
    validationBase: string;
    validationCarFields: string;
    validationHouseFields: string;
    validationLandFields: string;
    validationOtherFields: string;
    postingAsGuest: string;
    adminApproval: string;
  };
}

const so: Translations = {
  topBar: {
    welcome: "Soo dhawoow",
    guest: "",
  },
  nav: {
    home: "Guriga",
    weather: "Cimilada",
    postAd: "Geli Xayeysiis",
    marketplace: "Suuqa",
    marketplaceCars: "Baabuurta",
    marketplaceHouses: "Guryaha",
    marketplaceLand: "Dhulka",
    marketplaceOther: "Kale",
    jobs: "Shaqooyinka",
    findJob: "Raadi Shaqo",
    findEmployee: "Raadi Shaqaale",
  },
  user: {
    dashboard: "Bogga Maamulka",
    adminPanel: "Xafiiska Maamulka",
    signOut: "Ka bax",
    signIn: "Gal",
  },
  profile: {
    notMember: "Ma aha xubintiisa. Abuur akoon si aad u gasho.",
    loadError: "Khalad ayaa dhacay. Dib u isku day.",
  },
  footer: {
    description: "Suuqaaga dhamaystiran: iib, gad, ama kireeyso baabuurta, hantida iyo dhulka.",
    marketplace: "Suuqa",
    contactUs: "Nala Xiriir",
    safetyTips: "Talooyinka Ammaanka",
    safetyTip1: "Ku kulmaan goobaha ammaan ee dadweynaha",
    safetyTip2: "Xaqiiji alaabta ka hor intaadan bixin",
    safetyTip3: "Iska ilaali heshiisyada aad u fiican",
    aboutUs: "Naga Warran",
    terms: "Shuruudaha",
    privacy: "Xeerka Asturnaanta",
    rights: "Dhammaan xuquuqaha way ilaaliyaan.",
  },
  form: {
    listingType: "Nooca Xayeysiiska",
    title: "Cinwaanka *",
    city: "Magaalada *",
    price: "Qiimaha *",
    sellRent: "Iib / Kiro",
    forSale: "Iib",
    forRent: "Kiro",
    wanted: "Dooneysaa",
    carName: "Magaca Baabuurka *",
    model: "Moodeelka *",
    year: "Sanadka *",
    mileageKm: "Masaafada (km) *",
    condition: "Xaaladda *",
    conditionNew: "Cusub",
    conditionUsed: "La Isticmaalay",
    fuelType: "Nooca Shidaalka *",
    petrol: "Benziin",
    diesel: "Diesel",
    electric: "Korontada",
    hybrid: "Hybrid",
    transmission: "Geerka *",
    manual: "Gacanta",
    automatic: "Otomaatig",
    propertyType: "Nooca Hantida *",
    villa: "Fillo",
    apartment: "Ceeliyad",
    houseType: "Guri",
    studio: "Studio",
    rooms: "Qolalka *",
    bathrooms: "Musqusha *",
    areaSqm: "Ballaca (m²) *",
    landType: "Nooca Dhulka *",
    residential: "Guryaha",
    commercial: "Ganacsiga",
    agricultural: "Beeraha",
    industrial: "Warshadaha",
    locationDetails: "Faahfaahinta Goobta *",
    name: "Magaca",
    mobile: "Telefoon",
    contactEmail: "Iimaylka Xiriirka",
    description: "Sharaxaad",
    descriptionOther: "Sharaxaad * (Bayaanso waxa alaabtu tahay)",
    images: "Sawirrada",
    pasteImageUrl: "Ku dheji URL-ka sawirka",
    addUrl: "Ku Dar URL",
    uploadHint: "Faylasha la soo geliyay waxaa lagu kaydiyaa Supabase Storage. Sidoo kale waxaad ku dheji kartaa URL-yada sawirrada.",
    submit: "U Gudbi Ansixinta",
    update: "Cusboonaysii Xayeysiiska",
    cancelEdit: "Ka laabo wax ka beddelka",
    validationBase: "Fadlan buuxi cinwaanka, magaalada, iyo qiimaha saxda ah.",
    validationCarFields: "Fadlan buuxi dhammaan goobaha lagama maarmaanka ah ee baabuurka.",
    validationHouseFields: "Fadlan buuxi dhammaan goobaha lagama maarmaanka ah ee guriga.",
    validationLandFields: "Fadlan buuxi dhammaan goobaha lagama maarmaanka ah ee dhulka.",
    validationOtherFields: "Fadlan ku dar sharaxaad xayeysiisyada Kale.",
    postingAsGuest: "Waxaad ku sheegeysaa martida. Samee akoon si aad ugu raadiso xayeysiisyadaada.",
    adminApproval: "Xayeysiiskani wuxuu la baahan yahay ansixinta maamulka ka hor inta aan la daabicin.",
  },
};

export default so;
