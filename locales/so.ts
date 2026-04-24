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
}

const so: Translations = {
  topBar: {
    welcome: "Soo dhawoow",
    guest: "Martida",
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
};

export default so;
