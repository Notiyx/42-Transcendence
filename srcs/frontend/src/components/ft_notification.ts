import i18next from "../i18n";

type NotificationType = "success" | "error" | "warning" | "info";

const notificationStyles = {
  success: {
    icon: `<svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>`,
    barGradient: "from-green-400 to-green-600",
    borderColor: "border-green-500/50",
    textColor: "text-green-300",
  },
  error: {
    icon: `<svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>`,
    barGradient: "from-red-400 to-red-600",
    borderColor: "border-red-500/50",
    textColor: "text-red-300",
  },
  warning: {
    icon: `<svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>`,
    barGradient: "from-yellow-400 to-yellow-600",
    borderColor: "border-yellow-500/50",
    textColor: "text-yellow-300",
  },
  info: {
    icon: `<svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>`,
    barGradient: "from-cyan-400 to-cyan-600",
    borderColor: "border-cyan-500/50",
    textColor: "text-cyan-300",
  },
};

class ft_Notification {
  static #instance: ft_Notification;
  private notificationElement: HTMLDivElement | null = null;
  private currentTimer: number | null = null;

  private constructor() {}

  public static get instance(): ft_Notification {
    if (!ft_Notification.#instance) {
      ft_Notification.#instance = new ft_Notification();
    }
    return ft_Notification.#instance;
  }

  public static alert(
    textKey: string,
    type: NotificationType = "info",
    duration: number = 4000
  ) {
    const self = ft_Notification.instance;
    const styles = notificationStyles[type];

    if (self.currentTimer) {
      clearTimeout(self.currentTimer);
    }

    if (self.notificationElement) {
      self.notificationElement.remove();
    }

    self.notificationElement = document.createElement("div");

    const contentWrapper = document.createElement("div");
    contentWrapper.className = "flex items-center gap-4";

    const iconContainer = document.createElement("div");
    iconContainer.className = `${styles.textColor} flex-shrink-0`;
    iconContainer.innerHTML = styles.icon;

    const textContent = document.createElement("div");
    textContent.className = "text-white";
    textContent.textContent = i18next.t(textKey);

    contentWrapper.appendChild(iconContainer);
    contentWrapper.appendChild(textContent);
    self.notificationElement.appendChild(contentWrapper);

    self.notificationElement.className = `
      bg-slate-900/90 backdrop-blur-lg text-white
      p-4 rounded-xl border ${styles.borderColor} 
      w-full max-w-sm min-w-[300px]
      shadow-2xl shadow-black/30
      transition-transform duration-300 ease-out
      overflow-hidden relative
    `.trim();

    self.notificationElement.style.cssText = `
      position: fixed !important;
      top: 20px !important;
      right: 20px !important;
      z-index: 99999 !important;
      transform: translateX(120%);
    `;

    const progressBar = document.createElement("div");
    progressBar.className = `absolute bottom-0 left-0 h-1 bg-gradient-to-r ${styles.barGradient} rounded-b-xl`;
    progressBar.style.width = "100%";
    progressBar.style.transition = `width ${duration}ms linear`;

    self.notificationElement.appendChild(progressBar);

    document.body.appendChild(self.notificationElement);

    requestAnimationFrame(() => {
      self.notificationElement!.style.cssText = `
          position: fixed !important;
          top: 20px !important;
          right: 20px !important;
          z-index: 99999 !important;
          transform: translateX(0);
          transition: transform 300ms ease-out !important;
        `;
      progressBar.style.width = "0%";
    });

    self.currentTimer = window.setTimeout(() => {
      self.notificationElement!.style.cssText = `
        position: fixed !important;
        top: 20px !important;
        right: 20px !important;
        z-index: 99999 !important;
        transform: translateX(120%);
        transition: transform 300ms ease-out !important;
      `;
      self.notificationElement!.addEventListener(
        "transitionend",
        () => self.hide(),
        { once: true }
      );
    }, duration);
  }

  public hide() {
    if (this.notificationElement) {
      this.notificationElement.remove();
      this.notificationElement = null;
    }
  }
}

export default ft_Notification;
