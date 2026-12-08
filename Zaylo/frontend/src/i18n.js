
import i18n from "i18next";
import { initReactI18next } from "react-i18next";

const resources = {
  en: {
    translation: {
      home: "Home",
      shopAll: "Shop All",
      deals: "Deals",
      categories: "Categories",
      search: "Search products...",
      language: "Language",
      notifications: "Notifications",
      wishlist: "Wishlist",
      cart: "Cart",
      myAccount: "My Account",
      myOrders: "My Orders",
      myCart: "My Cart",
      settingsHelp: "Settings & Help",
      logout: "Logout"
    }
  },
  te: {
    translation: {
      home: "హోమ్",
      shopAll: "అన్ని ఉత్పత్తులు",
      deals: "ఆఫర్లు",
      categories: "వర్గాలు",
      search: "ఉత్పత్తులను వెతకండి...",
      language: "భాష",
      notifications: "నోటిఫికేషన్లు",
      wishlist: "కోరికల జాబితా",
      cart: "కార్ట్",
      myAccount: "నా ఖాతా",
      myOrders: "నా ఆర్డర్లు",
      myCart: "నా కార్ట్",
      settingsHelp: "సెట్టింగ్స్ & సహాయం",
      logout: "లాగ్ అవుట్"
    }
  },
  hi: {
    translation: {
      home: "होम",
      shopAll: "सभी उत्पाद",
      deals: "ऑफ़र",
      categories: "श्रेणियाँ",
      search: "उत्पाद खोजें...",
      language: "भाषा",
      notifications: "सूचनाएँ",
      wishlist: "पसंदीदा",
      cart: "कार्ट",
      myAccount: "मेरा खाता",
      myOrders: "मेरे ऑर्डर",
      myCart: "मेरा कार्ट",
      settingsHelp: "सेटिंग्स और सहायता",
      logout: "लॉग आउट"
    }
  }
};

const savedLanguage = localStorage.getItem("zaylo_language") || "en";

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: savedLanguage,
    fallbackLng: "en",
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
