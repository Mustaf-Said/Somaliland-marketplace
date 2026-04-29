// Somali translations - default language

export interface Translations {
  topBar: { welcome: string; guest: string };
  home: {
    searchPlaceholder: string;
    scrollHint: string;
    noResults: string;
    noResultsHint: string;
    resultsFor: string;
    tabAll: string;
  };
  nav: {
    home: string; weather: string; postAd: string;
    marketplace: string; marketplaceCars: string; marketplaceHouses: string;
    marketplaceLand: string; marketplaceOther: string;
    jobs: string; findJob: string; findEmployee: string;
  };
  user: { dashboard: string; adminPanel: string; signOut: string; signIn: string };
  profile: { notMember: string; loadError: string };
  footer: {
    description: string; marketplace: string; contactUs: string;
    safetyTips: string; safetyTip1: string; safetyTip2: string; safetyTip3: string;
    aboutUs: string; terms: string; privacy: string; rights: string;
  };
  form: {
    listingType: string; title: string; city: string; price: string;
    sellRent: string; forSale: string; forRent: string; wanted: string;
    carName: string; model: string; year: string; mileageKm: string;
    condition: string; conditionNew: string; conditionUsed: string;
    fuelType: string; petrol: string; diesel: string; electric: string; hybrid: string;
    transmission: string; manual: string; automatic: string;
    propertyType: string; villa: string; apartment: string; houseType: string; studio: string;
    rooms: string; bathrooms: string; areaSqm: string;
    landType: string; residential: string; commercial: string; agricultural: string; industrial: string;
    locationDetails: string; name: string; mobile: string; contactEmail: string;
    description: string; descriptionOther: string; images: string;
    pasteImageUrl: string; addUrl: string; uploadHint: string;
    submit: string; update: string; cancelEdit: string;
    validationBase: string; validationCarFields: string; validationHouseFields: string;
    validationLandFields: string; validationOtherFields: string;
    postingAsGuest: string; adminApproval: string;
  };
  listing: {
    pageTitle: string; pageSubtitle: string;
    forRent: string; forSale: string; wanted: string; published: string;
    brand: string; year: string; mileage: string; fuel: string;
    transmission: string; condition: string; type: string;
    rooms: string; bathrooms: string; area: string; floor: string;
    landType: string; location: string; description: string;
    contactSeller: string; sellerOnline: string; sellerOffline: string;
    chatWithSeller: string; chatTitle: string; chatDesc: string;
    writeMessage: string; sendMessage: string;
    chatNotAvailableTitle: string; chatNoAccount: string;
    chatNoSellerAccount: string; chatOwnListing: string;
    chatEmailHint: string; createAccountToChat: string; contactViaEmail: string;
    notFound: string;
  };
  dashboard: {
    title: string; myAds: string; messages: string; favorites: string;
    noAds: string; noMessages: string; noFavorites: string;
    edit: string; delete: string; remove: string; deleteConfirm: string;
    chatOpen: string; chatClosed: string; noMessagesThread: string;
    you: string; counterpart: string; writeReply: string; sendReply: string;
    contact: string; read: string; clickToRead: string; threadDesc: string;
    unreadSingle: string; unreadPlural: string; unreadClick: string;
    recently: string; noContent: string;
  };
  marketplace: {
    cars: string; houses: string; land: string; other: string; label: string;
    noListingsCar: string; noListingsHouse: string; noListingsLand: string; noListingsOther: string;
    viewAll: string; comingSoon: string; comingSoonDesc: string;
    listingsSuffix: string;
  };
  postAd: {
    successBadge: string; successTitle: string; successDesc: string;
    successReview: string; postAnother: string; createAccount: string;
  };
}

const so: Translations = {
  topBar: {
    welcome: "Soo dhawoow",
    guest: "Marti",
  },
  home: {
    searchPlaceholder: "halkan kuqor waxaad raadinaysid sida baabuur, guryo, iyo waxii lamida ...",
    scrollHint: "Hoosna waad usoconkartaa si aad uraadiso waxaad rabtay ↓",
    noResults: "Xayeysiis lama helin",
    noResultsHint: "Isku day eray kale ama hoos usoco si aad ubaadho",
    resultsFor: "natiijo ah",
    tabAll: "Dhamaan",
  },
  nav: {
    home: "Boga Hore",
    weather: "Cimilada",
    postAd: "Gasho Xayeysiis",
    marketplace: "Suuq",
    marketplaceCars: "Baabuur",
    marketplaceHouses: "Guryo",
    marketplaceLand: "Dhul",
    marketplaceOther: "Wax Kale",
    jobs: "Shaqooyin",
    findJob: "Shaqo Radi",
    findEmployee: "Shaqaale Raadi",
  },
  user: {
    dashboard: "Boga Maamulka",
    adminPanel: "Maamulka Adminka",
    signOut: "Ka bax",
    signIn: "Gal",
  },
  profile: {
    notMember: "Xubin matihid. Samayso akoon si aad u gasho.",
    loadError: "Khalad ayaa dhacay. Dib iskugu day.",
  },
  footer: {
    description: "Suuq dhamaystiran: iib, gad, ama kireeyso baabuurta, hantida iyo dhulka.",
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
    title: "Cinwaanka",
    city: "Magaalada",
    price: "Qiimaha",
    sellRent: "Iib / Kiro",
    forSale: "Iib",
    forRent: "Kiro",
    wanted: "Dooneysaa",
    carName: "Magaca Baabuurka",
    model: "Moodeelka",
    year: "Sanadka",
    mileageKm: "Masaafada (km)",
    condition: "Xaaladda",
    conditionNew: "Cusub",
    conditionUsed: "La Isticmaalay",
    fuelType: "Nooca Shidaalka",
    petrol: "Benziin",
    diesel: "Diesel",
    electric: "Korontada",
    hybrid: "Hybrid",
    transmission: "Geerka",
    manual: "Gacanta",
    automatic: "Otomaatig",
    propertyType: "Nooca Hantida",
    villa: "Fillo",
    apartment: "Ceeliyad",
    houseType: "Guri",
    studio: "Studio",
    rooms: "Qolalka",
    bathrooms: "Musqusha",
    areaSqm: "Ballaca (m²)",
    landType: "Nooca Dhulka",
    residential: "Guryaha",
    commercial: "Ganacsiga",
    agricultural: "Beeraha",
    industrial: "Warshadaha",
    locationDetails: "Faahfaahinta Goobta",
    name: "Magaca",
    mobile: "Telefoon",
    contactEmail: "Iimaylka Xiriirka",
    description: "Sharaxaad",
    descriptionOther: "Sharaxaad (Bayaanso waxa alaabtu tahay)",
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
  listing: {
    pageTitle: "Faahfaahinta Xayeysiiska",
    pageSubtitle: "Eeg macluumaadka xayeysiiska",
    forRent: "Kiro",
    forSale: "Iib",
    wanted: "Dooneysaa",
    published: "La daabacay",
    brand: "Magaca",
    year: "Sanadka",
    mileage: "Masaafada",
    fuel: "Shidaalka",
    transmission: "Geerka",
    condition: "Xaaladda",
    type: "Nooca",
    rooms: "Qolalka",
    bathrooms: "Musqusha",
    area: "Ballaca",
    floor: "Dabaqada",
    landType: "Nooca Dhulka",
    location: "Goobta",
    description: "Sharaxaad",
    contactSeller: "Xiriir Gadaha",
    sellerOnline: "Gadihiisu wuu online yahay",
    sellerOffline: "Gadihiisu wuu offline yahay",
    chatWithSeller: "La hadal gadaha",
    chatTitle: "La hadal gadaha",
    chatDesc: "Geli farriinta gadaha. Xaaladda waxay is cusboonaysiisaa markay labaduba online yihiin.",
    writeMessage: "Qor farriintaada...",
    sendMessage: "Dir Farriinta",
    chatNotAvailableTitle: "Sheekada ma jirto",
    chatNoAccount: "Haddaad rabto inaad la xiriirto gadaha, samee akoon oo gal.",
    chatNoSellerAccount: "Gadahan akoon ma lahan. Sheekada markaa la heli kari waayo.",
    chatOwnListing: "Kani waa xayeysiiskaaga. Iskuma soo dir farriimo.",
    chatEmailHint: "Waxaad kula xiriiri kartaa iimaylka adiga oo isticmaalaya badhanka hoose.",
    createAccountToChat: "Samee akoon si aad ula xiriirto",
    contactViaEmail: "Kula xiriir iimaylka",
    notFound: "Xayeysiiska lama helin.",
  },
  dashboard: {
    title: "Boga Maamulka",
    myAds: "Xayeysiisyadayda",
    messages: "Farriimaha",
    favorites: "La Jecel yahay",
    noAds: "Xayeysiis ma jiraan. Samee xayeysiiskaaga koowaad.",
    noMessages: "Farriimo ma jiraan weli",
    noFavorites: "La jecel yahay ma jiraan weli",
    edit: "Wax ka beddel",
    delete: "Tirtir",
    remove: "Ka saar",
    deleteConfirm: "Ma hubtaa inaad tirtireyso xayeysiiskaan?",
    chatOpen: "Sheekada waa furan tahay",
    chatClosed: "Sheekada waa xidhan tahay",
    noMessagesThread: "Farriimo kuma jiraan xaaladdan weli.",
    you: "Adiga",
    counterpart: "Xubinta kale",
    writeReply: "Qor jawaab...",
    sendReply: "Ka jawaab sheekada",
    contact: "Xiriir",
    read: "La Akhriyay",
    clickToRead: "Guji si aad u akhrido oo u jawaabto",
    threadDesc: "Akhri farriimta oo si toos ah u jawaab. Xaaladda waxay is cusboonaysiisaa markay labaduba online yihiin.",
    unreadSingle: "wadahadal aan la akhrin",
    unreadPlural: "wadahadallo aan la akhrin",
    unreadClick: "Guji si aad u akhrido.",
    recently: "Dhawaan",
    noContent: "(Farriimo la'aan)",
  },
  marketplace: {
    cars: "Baabuur",
    houses: "Guryo",
    land: "Dhul",
    other: "Wax Kale",
    label: "Suuq",
    noListingsCar: "Xayeysiis baabuur oo la ansixiyay lama helin",
    noListingsHouse: "Xayeysiis guri oo la ansixiyay lama helin",
    noListingsLand: "Xayeysiis dhul oo la ansixiyay lama helin",
    noListingsOther: "Xayeysiis kale oo la ansixiyay lama helin",
    viewAll: "Dhamaan Eeg",
    comingSoon: "Soo socda dhawaan ...",
    comingSoonDesc: "Qaybtan waxay tusi doontaa xayeysiisyo badan oo la ansixiyay.",
    listingsSuffix: "",
  },
  postAd: {
    successBadge: "Sugaya Dib u eegis",
    successTitle: "Xayeysiiska Loo Diray Dib u Eegis",
    successDesc: "Mahadsanid. Xayeysiiskaaga si guul ah ayaa loo gudbiyey waxayna sugaysaa ansixinta maamulka. Wuxuu muuqan doonaa dadweynaha ka dib ansixinta.",
    successReview: "Waqtiga dib u eegista: caadi ahaan 24 saac gudahood.",
    postAnother: "Geli Xayeysiis Kale",
    createAccount: "Samee Akoon si aad u Raadiso Xayeysiisyada",
  },
};

export default so;
