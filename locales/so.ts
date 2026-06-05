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
    downloadApp: string; appStore: string; googlePlay: string; installApp: string; iosInstallInstructions: string;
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
    edit: string; delete: string; remove: string; deleteConfirm: string; deleteCancel: string;
    markAsSold: string; markAsAvailable: string; sold: string;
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
    pageTitle: string; pageSubtitle: string;
    successBadge: string; successTitle: string; successDesc: string;
    successReview: string; postAnother: string; createAccount: string;
    needAccountToPost: string;
  };
  jobs: {
    findJobTitle: string; findJobSubtitle: string; createJobSeekerAd: string;
    searchPlaceholderJob: string; loadingOpportunities: string;
    noJobsFound: string; noJobsDesc: string;
    findEmployeeTitle: string; findEmployeeSubtitle: string; createJobAd: string;
    searchPlaceholderEmployee: string; loadingTalent: string;
    noCandidatesFound: string; noCandidatesDesc: string;
    filters: string; search: string;
  };
  about: {
    title: string; subtitle: string; intro: string;
    whatWeOfferTitle: string; whatWeOfferDesc: string;
    ourGoalTitle: string; ourGoalDesc: string;
    supportTitle: string; supportDesc: string;
    responsibilityTitle: string; responsibilityDesc: string;
    footerNote: string;
  };
  terms: {
    title: string; subtitle: string;
    platformUseTitle: string; platformUseDesc: string;
    userResponsibilityTitle: string; userResponsibilityDesc: string;
    listingsTitle: string; listingsDesc: string;
    contentTitle: string; contentDesc: string;
    changesTitle: string; changesDesc: string;
    footerNote: string;
  };
  privacy: {
    title: string; subtitle: string; intro: string;
    collectTitle: string; collectItem1: string; collectItem2: string; collectItem3: string;
    useTitle: string; useItem1: string; useItem2: string; useItem3: string;
    sharingTitle: string; sharingDesc: string;
    securityTitle: string; securityDesc: string;
    contactTitle: string; contactDesc: string;
    footerNote: string;
  };
  weather: {
    forecastTitle: string;
    subtitle: string;
    now: string; feels: string; humidity: string; wind: string;
    coverage: string; to: string; days: string; source: string;
    forecastOnlyNote: string; includesClimate: string;
    searchPlaceholder: string; searchBtn: string;
    dataRange: string; forecastOnlyBtn: string; fullYear: string;
    startWeekOn: string; sunday: string; monday: string;
    daySun: string; dayMon: string; dayTue: string; dayWed: string;
    dayThu: string; dayFri: string; daySat: string;
    monthJan: string; monthFeb: string; monthMar: string; monthApr: string;
    monthMay: string; monthJun: string; monthJul: string; monthAug: string;
    monthSep: string; monthOct: string; monthNov: string; monthDec: string;
    monthFullJan: string; monthFullFeb: string; monthFullMar: string; monthFullApr: string;
    monthFullMay: string; monthFullJun: string; monthFullJul: string; monthFullAug: string;
    monthFullSep: string; monthFullOct: string; monthFullNov: string; monthFullDec: string;
    night: string; projection: string;
    noData: string;
    errorLoad: string; errorNotFound: string; errorDidYouMean: string;
    errorTryAnother: string; errorLocationLoad: string;
    widgetTitle: string; somaliCities: string; viewForecast: string;
    updated: string; errorLoadData: string; errorLoadList: string; errorTryLocation: string;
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
    description: "Suuq dhamaystiran: iibso, iibi, kiree ama kireyso, Cusayb ama Mustacmal sida gawaari, guryo, dhul iyo wax kaloo badan.",
    marketplace: "Suuq",
    contactUs: "Nalasoo Xiriir",
    safetyTips: "Talooyinka Ammaanka",
    safetyTip1: "Ku kulma goobo amaana sida goobaha dadweynaha",
    safetyTip2: "Hubi alaabta intaanad bixin lacag",
    safetyTip3: "Iska ilaali wixii madmadaw kujiro",
    aboutUs: "Nagu saabsan",
    terms: "Shuruudaha",
    privacy: "Xeerka Asturnaanta",
    rights: "Xuquuqdu way dhawrsantahay.",
    downloadApp: "Ku soodejiso App-ka Mobilkaaga",
    appStore: "App Store",
    googlePlay: "Google Play",
    installApp: "Halkan riix",
    iosInstallInstructions: 'Taabo astaanta wadaagga (□↑) ka dibna dooro "Add to Home Screen"',
  },
  form: {

    listingType: "Nooca Xayeysiiska",
    title: "Cinwaan usamee",
    city: "Magaalada",
    price: "Qiimaha",
    sellRent: "Iib / Kiro",
    forSale: "Iib",
    forRent: "Kiro",
    wanted: "Doonis",
    carName: "Magaca Baabuurka",
    model: "Moodeelka",
    year: "Sanadka",
    mileageKm: "Masaafada (km)",
    condition: "Xaaladiisa",
    conditionNew: "Cusub",
    conditionUsed: "La Isticmaalay",
    fuelType: "Nooca Shidaalka",
    petrol: "Bansiin",
    diesel: "Dhiisel",
    electric: "Koronto",
    hybrid: "Hybrid",
    transmission: "Geerka",
    manual: "Caadi",
    automatic: "Otomaat",
    propertyType: "Nooca Guriga",
    villa: "Filo",
    apartment: "Daar",
    houseType: "Guri",
    studio: "Qol-iyo-fadhi",
    rooms: "Qolalka",
    bathrooms: "Musqul",
    areaSqm: "Ballaca (m²)",
    landType: "Dhulku noqonkaro",
    residential: "Guryo",
    commercial: "Ganacsi",
    agricultural: "Beero",
    industrial: "Wershado",
    locationDetails: "Faahfaahinta Goobta",
    name: "Magacaaga",
    mobile: "Telefoonka",
    contactEmail: "Iimayl lagaala Xiriiro",
    description: "Sharaxaad",
    descriptionOther: "Sharaxaad kabixi(Alaabtu maxay tahay)",
    images: "Sawirada",
    pasteImageUrl: "Ku dheji URL-ka sawirka",
    addUrl: "Ku Dar URL",
    uploadHint: "Faylasha la soo geliyay waxaa lagu kaydiyaa Supabase Storage. Sidoo kale waxaad ku dhejin kartaa URL-yada sawirrada.",
    submit: "U Gudbi Ansixinta",
    update: "Cusboonaysii Xayeysiiska",
    cancelEdit: "Ka laabo wax ka bedel",
    validationBase: "Fadlan buuxi cinwaanka, magaalada, iyo qiimaha saxda ah.",
    validationCarFields: "Fadlan buuxi meelaha muhiimka ah ee calaamadaa leh (*).",
    validationHouseFields: "Fadlan buuxi meelaha muhiimka ah ee calaamadaa leh (*).",
    validationLandFields: "Fadlan buuxi meelaha muhiimka ah ee calaamadaa leh (*).",
    validationOtherFields: "Fadlan buuxi meelaha muhiimka ah ee calaamadaa leh (*).",
    postingAsGuest: "Samayso akoon si'aad xubin unoqotid xaxaysiintaadana toos ulasocotid.",
    adminApproval: "Ansixinta maamulka kadib baa lasoogelinayaa.",
  },
  listing: {
    pageTitle: "Faahfaahinta Xayeysiiskan",
    pageSubtitle: "Macluumaadkiisa hoos kafiirso",
    forRent: "Kiro",
    forSale: "Iib",
    wanted: "Doonis",
    published: "Lasoogeliyey",
    brand: "Magaciisa",
    year: "Sanadkiisa",
    mileage: "Masaafada",
    fuel: "Shidaalkiisa",
    transmission: "Geerkiisa",
    condition: "Xaaladiisa",
    type: "Noociisa",
    rooms: "Qolalka",
    bathrooms: "Musqulaha",
    area: "Ballaca",
    floor: "Dabaqa",
    landType: "Nooca Dhulka",
    location: "Goobta",
    description: "Sharaxaad",
    contactSeller: "Laxiriir soogeliyeha",
    sellerOnline: "soogeliyahu waa online",
    sellerOffline: "soogeliyahu waa offline",
    chatWithSeller: "La hadal soogeliyaha",
    chatTitle: "La hadal soogeliyaha",
    chatDesc: "Markaad labadiinuba kujirtaan halkan baad toos isugujawaabikartaan.",
    writeMessage: "Qor fariintaada...",
    sendMessage: "Dir Fariinta",
    chatNotAvailableTitle: "Wadahadal masamaynkartid",
    chatNoAccount: "samayso akoon oo gal kadib toos ulaxiriir soogeliyaha.",
    chatNoSellerAccount: "Toos loolama xidhiidhi karo soogeliyaha ma lahan akoon.",
    chatOwnListing: "Kani waa xayeysiiskaagii. fariin iskumadiri kartid.",
    chatEmailHint: "Hadiikale kula xiriir iimaylkiisa hoose",
    createAccountToChat: "Halkan kudhufo oo samayso akoon",
    contactViaEmail: "La xiriir",
    notFound: "Xayeysiis lama helin.",
  },
  dashboard: {
    title: "Boga Maamulka",
    myAds: "Xayeysiisay",
    messages: "Fariimo",
    favorites: "Xiisayn",
    noAds: "Mahaysatid xayeysiis. Samee xayeysiiskaaga koobaad.",
    noMessages: "Fariimo maad helin weli",
    noFavorites: "Xiisayn maad ku darsan weli",
    edit: "Wax ka bedel",
    delete: "Tirtir",
    remove: "Ka saar",
    deleteConfirm: "Ma hubtaa inaad tirtireyso xayeysiiskan?",
    deleteCancel: "Ka noqo",
    markAsSold: "La iibiyay",
    markAsAvailable: "Weli iib",
    sold: "La Iibiyay",
    chatOpen: "waad lahadlikartaa",
    chatClosed: "Lamahadlikartid",
    noMessagesThread: "Fariimo kuma jiraan weli.",
    you: "Adiga",
    counterpart: "Xubinta kale",
    writeReply: "Qor jawaab...",
    sendReply: "Ka jawaab fariintan",
    contact: "Xiriir",
    read: "La Akhriyay",
    clickToRead: "Guji si aad u akhrido",
    threadDesc: "Akhri fariinta oo kajawaab. Markaad labadiinuba kujirtaan halkan baad toos isugujawaabikartaan.",
    unreadSingle: "Qoral aan la akhrin",
    unreadPlural: "Qoraalo aan la akhrin",
    unreadClick: "Guji si aad u akhrido.",
    recently: "Dhawaan",
    noContent: "(Farriimo la'aan)",
  },
  marketplace: {
    cars: "Baabuurta",
    houses: "Guryaha",
    land: "Dhulalka",
    other: "Waxii Kale",
    label: "Suuq",
    noListingsCar: "Xayeysiis baabuur oo la ansixiyay lama helin",
    noListingsHouse: "Xayeysiis guri oo la ansixiyay lama helin",
    noListingsLand: "Xayeysiis dhul oo la ansixiyay lama helin",
    noListingsOther: "Xayeysiis kale oo la ansixiyay lama helin",
    viewAll: "Eeg Waxbadan",
    comingSoon: "Soo socda dhawaan ...",
    comingSoonDesc: "Qaybtan waxay kutusi doontaa xayeysiisyo badan oo la ansixiyay.",
    listingsSuffix: "Qaybta",
  },
  postAd: {
    pageTitle: "Gasho Xayeysiis",
    pageSubtitle: "Martida iyo xubnahuba waxay gudbin karaan xayeysiisyada baabuurta, guryaha, dhulka, iyo alaabaha kale. Xayeysiis kasta maamulku wuxuu dib u eegayaa ka hor inta aanay dadweynuhu arkin.",
    successBadge: "Sugaya Dib u eegis",
    successTitle: "Xayaysiiskan maamulkaa Dib u eegaya",
    successDesc: "Mahadsanid. Gudbintii wuuku baasay ansixinta maamulkaa Kadib webkuu soogelayaa.",
    successReview: "Waqtiga dib u eegista: caadi ahaan 24 saac gudahood.",
    postAnother: "Geli Xayeysiis Kale",
    createAccount: "Samee Akoon si aad u lasocotid xayeysiiskaaga",
    needAccountToPost: "Waxaad u baahantahay akoon si aad xayeysiis ku darishid.",
  },
  about: {
    title: "Ku Saabsan Sahal",
    subtitle: "Baro wax badan oo ku saabsan suuqan onlinka ah, adeegyadayada, iyo sida aanu u caawino dadka in ay sifudud u iibiyaan, iibsadaan, ama kireeyaan sifudud iyo meelkasta aad joogtid sida guri, shaqo ama wada lamaraayo",
    intro: "Sahal waa suuq online oo maxali ah loona sameeyey si sahlan inuu kuuga fududeeyo iibsashada, iibinta, iyo kiradda — baabuurta, guryaha, dhulka, iyo alaabaha kale.",
    whatWeOfferTitle: "Waxa Aan Bixino",
    whatWeOfferDesc: "Barnaamijkeennu wuxuu dadka iskugu xidaa si fudud oo la aaminsan yahay. Waxaad ka baadhi kartaa xayeysiisyada, gelin kartaa xayeysiiskaaga, oo heli kartaa wax kasta — baahiyaha yaryar ilaa maalgelinta waaweyn sida gawaari iyo hantida kaleba.",
    ourGoalTitle: "Hadafka Aanu Leenahay",
    ourGoalDesc: "Waxaan doonayaa in aanu fududeyno anagoo kaashanayna khibradda aanu suuqa onlinka uleenahay in aanu ka caawino isticmaaleyaasha in ay si dhaqso ah oo amaan ah iskuxidhno bulshada sifududna wax ukalaiibsadaan. Sahal waxuu kuusoorta gelinayaa inaad si fudud, amaan leh, aad u iibinkaro ama u iibsankarto sitoosa afkaaga hooyana kulaxidhiidhi kartid macmiishoodhan",
    supportTitle: "Taageero & Xiriir",
    supportDesc: "Waxaad nala xiriiri kartaa goor kasta hadaad u baahantahay caawimad, su'aalo qabtid, ama taageero u baahantahay si aad u isticmaasho Webkan ama wixi kale ee nagusaabsan anaga.",
    responsibilityTitle: "Masuuliyad",
    responsibilityDesc: "Sahal wuxuu bixiyey barnaamij ay isticmaaleyaashu ama bulshadu iskuguxidhmaan. Mas'uul kamanoqono heshiisyada dhexmara macaamiisha, ama natiijooyinka kadhasha iibiyeyaasha iyo iibsadeyaasha. Had iyo jeer hubso oo sinadiifa ula xiriir macmiilka kale, raac xeerarka, oo raac talooyinkayaga xaga amaanka ah marka aad iibinayso, iibsanayso, ama kiraynayso.",
    footerNote: "Markaad isticmaasho Sahal, waxaad ogolaanaysaa inaad raacdo tilmaamaha barnaamijkeenna oo aad ixtiraami doonto macaamiisha kale. Waxaanu si joogto ah u shaqeynaa 24/7 si u webku amaan u noqdo oo faa'iido leh.",
  },
  terms: {
    title: "Shuruudaha & Xaaladaha",
    subtitle: "Shuruudahani waxay sharaxaan sida Sahal u shaqeeyo, waxa aad ka filayso barnaamijka, iyo masuuliyaadaha isticmaaleyaasha.",
    platformUseTitle: "Isticmaalka Barnaamijka",
    platformUseDesc: "Sahal wuxuu bixiyaa barnaamij ay macaamiishu sifudud oo amaanah u wada xidhiidhaan kala adeegtaan , si live ah ama ama iimayl ahaan ama telifoonba. Adiga ayaa masuul ka ah macluumaadka aad gudbiso.",
    userResponsibilityTitle: "Masuuliyadda Isticmaalaha",
    userResponsibilityDesc: "Waxaad ogolaanaysaa inaad barnaamijka si nadiif ah u isticmaasho, ka fogaatid wixii khiyaano ah, oo si xushmad leh ula xiriirto isticmaaleyaasha kale.",
    listingsTitle: "Xayeysiisyada iyo Macaamiilada",
    listingsDesc: "Sahal kuma luglaha wixii macaamiilada u dhexeeya ama isticmaaleyaasha. Had iyo jeer si taxadar leh hubso faahfaahinta alaabtaad rabtid inaad hesho intaadan heshiis ama lacag bixin.",
    contentTitle: "Xeerka xadgudubka",
    contentDesc: "Waanu ka xidhaynaa akoonka waxii ku xadgudba xeerarkayaga, sida been abuurga, ama wixii kale ee waxyeelo gaadhsiinaya bulshadda.",
    changesTitle: "Isbedelada Shuruuda",
    changesDesc: "Waanu cusboonaysiinaa shuruudahan si joogta ah waqti kadib ama hadii sookordhaan wax kasuubsan. Isticmaalka joogtada ah ee barnaamijka macnaheedu waa inaad aqbashay shuruudaha cusboonaysiinta.",
    footerNote: "Markaad isticmaasho Sahal, waxaad ogolaanaysaa inaad raacdo Shuruudahan & Xeerarkan.",
  },
  weather: {
    forecastTitle: "Saadaasha Cimilada",
    subtitle: "Jadwalkan/Wedgit wuxuu sheegayaa qiimaynta hada jirtaa . Unugyada maalinlaha ahi waxay muujiyaan heerkulka ta ugu saraysa/maalinta iyo ta ugu hooseeya/habeenka.",
    now: "Hada",
    feels: "Dareemeysa",
    humidity: "Qoyaan",
    wind: "Dabayl",
    coverage: "Xadka",
    to: "ilaa",
    days: "maalmood",
    source: "Ilaha Xogta",
    forecastOnlyNote: "Saadaasha kaliya ayaa la muujinayaa",
    includesClimate: "Waxaa ku jira qiyaasta billaha dambe",
    searchPlaceholder: "Raadi magaalo ama dal",
    searchBtn: "Raadi",
    dataRange: "Xadka Xogta",
    forecastOnlyBtn: "Sadaasho Kooban",
    fullYear: "Sanadka Oo Dhan",
    startWeekOn: "Bilowga Todobaadka",
    sunday: "Axad",
    monday: "Isniin",
    daySun: "Axd",
    dayMon: "Isn",
    dayTue: "Tal",
    dayWed: "Arb",
    dayThu: "Kha",
    dayFri: "Jim",
    daySat: "Sab",
    monthJan: "Jan",
    monthFeb: "Feb",
    monthMar: "Mar",
    monthApr: "Abr",
    monthMay: "May",
    monthJun: "Jun",
    monthJul: "Jul",
    monthAug: "Ogs",
    monthSep: "Seb",
    monthOct: "Okt",
    monthNov: "Nov",
    monthDec: "Dis",
    monthFullJan: "Janaayo",
    monthFullFeb: "Febraayo",
    monthFullMar: "Maarso",
    monthFullApr: "Abriil",
    monthFullMay: "Maayo",
    monthFullJun: "Juun",
    monthFullJul: "Julaay",
    monthFullAug: "Ogosto",
    monthFullSep: "Sebtembar",
    monthFullOct: "Oktoobar",
    monthFullNov: "Noofembar",
    monthFullDec: "Diseembar",
    night: "Habeen",
    projection: "Qiyaas",
    noData: "Xog lama helin bishaan.",
    errorLoad: "Saadaasha cimilada lama soo qaadi karin.",
    errorNotFound: "Magaalo lama helin. Fadlan hubi habka qoritaanka oo dib isku day.",
    errorDidYouMean: "Magaalo lama helin. Ma ka jeceshahay kuwan?",
    errorTryAnother: "Magaalada lama heli karin. Isku day magaalo kale.",
    errorLocationLoad: "Cimilada goobta lama soo qaadi karin.",
    widgetTitle: "Cimilada",
    somaliCities: "Magaalooyinka Somaliland (Hada)",
    viewForecast: "Fiiri saadaasha 30-maalmood",
    updated: "La cusbooneysiiyey",
    errorLoadData: "Macluumaadka cimilada lama soo heli karo.",
    errorLoadList: "Liiska cimilada magaalooyinka lama soo heli karo.",
    errorTryLocation: "Goobta la raadinayey lama helin. Ku day magaalo kale.",
  },
  privacy: {
    title: "Xeerka Asturnaanta",
    subtitle: "Waxaan sicad usharaxnaa xogta aan ururinno, sida aan u isticmaalno, iyo sida aan ku ilaalino macluumaadkaaga markaad isticmaasho Sahal.",
    intro: "Asturnaanta ayaanu qiimeynaa waxaanan u heelanahay ilaalinta macluumaadkaaga shakhsiga ah.",
    collectTitle: "Macluumaadka Aan Ururino",
    collectItem1: "Magaca, iimaylka, iyo macluumaadka xiriirka",
    collectItem2: "Akoonka iyo macluumaadka xayeysiisyada",
    collectItem3: "Xogta isticmaalka si aan adeegyadayada u horumarino",
    useTitle: "Sida Aan Macluumaadkaaga U Isticmaalno",
    useItem1: "Si aanu barnaamijka u fududayno oo u horumarino",
    useItem2: "Si aan kuula xiriirno",
    useItem3: "Si aan amaanka u dhowrno oo aan khiyaanada ka hortagno",
    sharingTitle: "Wadaagga Xogta",
    sharingDesc: "Xogtaada shakhsiga ah kama iibin doono dhinacyo sadexaad.",
    securityTitle: "Amaanka",
    securityDesc: "Waxaan isticmaalnaa nidaam casri ah sida kuwa sharikada waawayn si aan xogtaada u ilaalino.",
    contactTitle: "Xiriir",
    contactDesc: "Haddaad su'aalo ka qabtid siyaasada ama nidaamka SAHAL, waxaad nagala soo xiriir kartaa cinwaanada hoos kuqoran.",
    footerNote: "Markaad isticmaasho Sahal, waxaad ogolaanaysaa Xeerkan Asturnaanta.",
  },
  jobs: {
    findJobTitle: "Raadi Shaqadaad Rabtay",
    findJobSubtitle: "Raadso fursadaha shaqo ee shirkadaha ugu waaweyn Somaliland.",
    createJobSeekerAd: "Samee Xayeysiis Raadinshaqo",
    searchPlaceholderJob: "Raadi cinwaanka shaqada, shirkada, ama goobta...",
    loadingOpportunities: "Fursadaha waa la soo raraa...",
    noJobsFound: "Shaqo lama helin",
    noJobsDesc: "Isku day ereyada kale ama shaandhaynta.",
    findEmployeeTitle: "Raadi Xirfadlayaasha Ugu Fiican",
    findEmployeeSubtitle: "Halkan ka dhex raadi xirfadlayaal aqoon leh oo raadinaaya shaqo.",
    createJobAd: "Samee Xayeysiis Shaqo",
    searchPlaceholderEmployee: "Raadi magaca, xirfadda, ama goobta...",
    loadingTalent: "Xirfadlayaasha waa la raadinayaa...",
    noCandidatesFound: "Qof kuhaboon weli lama helin",
    noCandidatesDesc: "Isku day ereyada kale ama shaandhayn samee.",
    filters: "Shaandhayn",
    search: "Raadi",
  },
};

export default so;
