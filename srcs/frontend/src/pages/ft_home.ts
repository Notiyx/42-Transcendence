import i18next from "../i18n";
import { switchPage } from "../main";
import { LanguageSwitcher } from "./panel/LanguageSwitcher";

class ft_Home {
  private appContainer: HTMLDivElement;
  private languageSwitcher: LanguageSwitcher;
  
  constructor(appContainer: HTMLDivElement) {
    this.appContainer = appContainer;
    this.languageSwitcher = new LanguageSwitcher(() => {
      this.render();
    });
  }

  public render() {
    this.appContainer.innerHTML = '';
    const switcherContainer = document.createElement('div');
    switcherContainer.className = "absolute top-4 right-4";
    switcherContainer.appendChild(this.languageSwitcher.render());
    this.appContainer.appendChild(switcherContainer);

    const container = document.createElement('div');
    container.className = "min-h-screen flex flex-col items-center justify-center font-mono text-center p-4";

    const title = document.createElement('h1');
    title.className = "text-5xl sm:text-6xl md:text-8xl font-bold text-cyan-300 tracking-widest shadow-glow-cyan animate-pulse";
    title.textContent = '[TRANSCENDENCE]';

    const message = document.createElement('p');
    message.className = "text-slate-400 mt-4 max-w-lg";
    message.textContent = i18next.t('message.transcendence');

    const buttonsContainer = document.createElement('div');
    buttonsContainer.className = "mt-12 flex flex-col sm:flex-row gap-4";

    const loginBtn = document.createElement('button');
    loginBtn.className = "px-8 py-3 rounded-md bg-cyan-500/80 text-lg font-bold text-slate-900 hover:bg-cyan-400 transition-colors";
    loginBtn.textContent = i18next.t('action.login');
    loginBtn.addEventListener('click', () => {
      switchPage('/login');
    });

    const registerBtn = document.createElement('button');
    registerBtn.className = "px-8 py-3 rounded-md border border-cyan-500 text-lg font-medium text-cyan-400 hover:bg-cyan-500/20 transition-colors";
    registerBtn.textContent = i18next.t('action.signup');
    registerBtn.addEventListener('click', () => {
      switchPage('/register');
    });

    buttonsContainer.appendChild(loginBtn);
    buttonsContainer.appendChild(registerBtn);

    container.appendChild(title);
    container.appendChild(message);
    container.appendChild(buttonsContainer);

    this.appContainer.appendChild(container);
  }
}

export {ft_Home};
