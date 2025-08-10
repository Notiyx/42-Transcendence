import ft_Notification from "../ft_notification";
import i18next from "../../i18n";

class GoogleUsernameModal {
  private modalElement: HTMLDivElement | null = null;
  private onUsernameSubmit: (username: string) => void;
  private handleKeyDownRef = this.handleKeyDown.bind(this);

  constructor(onUsernameSubmit: (username: string) => void) {
    this.onUsernameSubmit = onUsernameSubmit;
  }

  private async handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const formData = new FormData(form);
    const username = formData.get("username") as string;

    if (!username || username.trim().length < 3) {
      ft_Notification.alert(i18next.t("modal.google.usernameError"), 'error');
      return;
    }

    this.hide();
    this.onUsernameSubmit(username.trim());
  }

  private handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      this.hide();
    }
  }

  public show(googleData: any) {
    this.modalElement = document.createElement("div");
    this.modalElement.className =
      "fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center font-mono z-50";
    this.modalElement.innerHTML = `
      <div class="relative bg-slate-800 p-8 rounded-lg shadow-lg border border-cyan-500/20 w-full max-w-md text-center">
        <h2 class="text-2xl font-bold text-cyan-300 mb-4">${i18next.t("modal.google.welcome")}</h2>
        <p class="text-slate-400 mb-6">${i18next.t("modal.google.chooseUsername")}</p>
        <div class="flex items-center justify-center mb-6">
          <img src="${googleData.picture}" alt="Profile" class="w-16 h-16 rounded-full border-2 border-cyan-500">
          <div class="ml-4 text-left">
            <p class="text-white font-bold">${googleData.name}</p>
            <p class="text-slate-400 text-sm">${googleData.email}</p>
          </div>
        </div>
        <form id="username-form" class="space-y-4">
          <input 
            name="username" 
            type="text" 
            required
            placeholder="${i18next.t("modal.google.usernamePlaceholder")}"
            class="w-full bg-slate-900/50 border border-slate-700 px-3 py-2 text-slate-300 placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-0 rounded-md"
            maxlength="20"
            pattern="[a-zA-Z0-9_-]+"
            title="Username can only contain letters, numbers, underscores and hyphens"
          >
          <button type="submit" class="w-full justify-center rounded-md bg-cyan-500/80 py-2 px-4 text-sm font-bold text-slate-900 hover:bg-cyan-400">
            ${i18next.t("modal.google.createAccount")}
          </button>
        </form>
      </div>
    `;

    document.body.appendChild(this.modalElement);

    const form = this.modalElement.querySelector<HTMLFormElement>("#username-form");
    form?.addEventListener("submit", (event) => this.handleSubmit(event));
    document.addEventListener("keydown", this.handleKeyDownRef);


    const input = this.modalElement.querySelector<HTMLInputElement>('input[name="username"]');
    input?.focus();
  }

  public hide() {
    if (this.modalElement) {
      this.modalElement.remove();
      this.modalElement = null;
      document.removeEventListener("keydown", this.handleKeyDownRef);
    }
  }
}

export { GoogleUsernameModal };
