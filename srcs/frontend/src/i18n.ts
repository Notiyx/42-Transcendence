import i18next from "i18next";

import EN from "./locales/en.json";
import FR from "./locales/fr.json";
import ZH from "./locales/zh.json";

const lang = "en";

i18next.init({
  lng: lang ? lang : 'en',
  fallbackLng: "en",
  resources: {
    en: { translation: EN },
    fr: { translation: FR },
    zh: { translation: ZH },
  },
});

export default i18next;
