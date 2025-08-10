import ft_Context from "../../components/ft_context";
import i18next from "../../i18n";

type LanguageCode = "fr" | "en" | "zh";

class LanguageSwitcher {
  private onLanguageChange: () => void;
  private isOpen = false;
  private languageSwitcherElement: HTMLDivElement;

  constructor(onLanguageChange: () => void) {
    this.onLanguageChange = onLanguageChange;
    this.languageSwitcherElement = document.createElement("div");
    this.languageSwitcherElement.className = "relative font-mono";
  }

  private toggleMenu() {
    this.isOpen = !this.isOpen;
    const menu = this.languageSwitcherElement.querySelector("#language-menu");
    const icon = this.languageSwitcherElement.querySelector(
      "#language-toggle-icon svg"
    );
    if (this.isOpen) {
      menu?.classList.remove("opacity-0", "scale-95", "invisible");
      icon?.classList.add("rotate-180");
    } else {
      menu?.classList.add("opacity-0", "scale-95", "invisible");
      icon?.classList.remove("rotate-180");
    }
  }

  private selectLanguage(lang: LanguageCode) {
    ft_Context.setLanguage(lang);
    i18next.changeLanguage(lang);
    this.onLanguageChange();
    this.toggleMenu();
  }

  public render(): HTMLElement {
    this.languageSwitcherElement.innerHTML = `
      <button id="language-toggle-icon" class="p-2 rounded-full bg-slate-700/50 hover:bg-slate-700 text-slate-300 transition-transform duration-300">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9V3" /></svg>
      </button>

      <div id="language-menu" class="absolute right-0 mt-2 w-40 bg-slate-900 border border-slate-700 rounded-md shadow-lg py-1 z-50
                                   opacity-0 scale-95 invisible transition-all duration-200 ease-out origin-top-right">
        <button data-lang="fr" class="block w-full text-left px-4 py-2 text-sm text-slate-300 hover:bg-slate-700/50">${i18next.t(
          "language.french",
          "Français"
        )}</button>
        <button data-lang="en" class="block w-full text-left px-4 py-2 text-sm text-slate-300 hover:bg-slate-700/50">${i18next.t(
          "language.english",
          "English"
        )}</button>
        <button data-lang="zh" class="block w-full text-left px-4 py-2 text-sm text-slate-300 hover:bg-slate-700/50">${i18next.t(
          "language.chinese",
          "中文"
        )}</button>
      </div>
    `;

    this.languageSwitcherElement
      .querySelector("#language-toggle-icon")
      ?.addEventListener("click", () => this.toggleMenu());

    this.languageSwitcherElement
      .querySelectorAll("[data-lang]")
      .forEach((button) => {
        button.addEventListener("click", () => {
          const lang = button.getAttribute("data-lang") as LanguageCode;
          this.selectLanguage(lang);
        });
      });

    const prefered = ft_Context.getLanguage();
    if (prefered) {
      console.log(`lang = ${prefered}`);
      i18next.changeLanguage(prefered);
    }
    return this.languageSwitcherElement;
  }
}

export { LanguageSwitcher };
