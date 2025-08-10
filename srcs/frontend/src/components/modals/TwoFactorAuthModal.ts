import ft_Notification from "../ft_notification";
import i18next from "../../i18n";
import ft_Context from "../ft_context";

class TwoFactorAuthModal {
  private modalElement: HTMLDivElement | null = null;
  private onVerifySuccess: () => void;
  private handleKeyDownRef = this.handleKeyDown.bind(this);
  private login: string = "";

  constructor(onVerifySuccess: () => void) {
    this.onVerifySuccess = onVerifySuccess;
  }

  private async handleVerifySubmit(event: SubmitEvent) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const code = (form.elements.namedItem("2fa-code") as HTMLInputElement)
      .value;

    if (!code || !this.login) return;

    ft_Context.on2FA(
      { login: ft_Context.getUsername(), code },
      () => {
        this.hide();
        ft_Notification.alert(
          i18next.t("message.loginSuccess", "Login successful"),
          "success"
        );
        ft_Context.setUsername(this.login);
        this.onVerifySuccess();
      },
      () => {
        ft_Notification.alert(
          i18next.t("error.invalidCode", "Invalid code"),
          "error"
        );
        console.error("2FA Verification Error");
      }
    );
  }

  private close() {
    this.hide();
    ft_Notification.alert(
      i18next.t("message.loginCancelled", "Login cancelled")
    );
  }

  private handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      this.close();
    }
  }

  public show(login: string) {
    this.login = login;

    this.modalElement = document.createElement("div");
    this.modalElement.className =
      "fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center font-mono z-50";
    this.modalElement.innerHTML = `
      <div class="relative bg-slate-800 p-8 rounded-lg shadow-lg border border-cyan-500/20 w-full max-w-sm text-center backdrop-blur-sm">
        <button id="close-modal-btn" class="absolute top-2 right-2 text-slate-500 hover:text-white transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <h2 class="text-2xl font-bold text-cyan-300 mb-4">${i18next.t(
          "modal.twofa.title"
        )}</h2>
        <p class="text-slate-400 mb-6">${i18next.t(
          "modal.twofa.description"
        )}</p>
        <form id="form-2fa" class="space-y-4">
          <input name="2fa-code" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="6" required
                 class="w-full bg-slate-900/50 border border-slate-700 px-3 py-2 text-center text-2xl tracking-widest text-slate-300 placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-0 rounded-md"
                 placeholder="------">
          <button type="submit" class="w-full justify-center rounded-md bg-cyan-500/80 py-2 px-4 text-sm font-bold text-slate-900 hover:bg-cyan-400">
            ${i18next.t("modal.twofa.verify")}
          </button>
        </form>
      </div>
    `;

    document.body.appendChild(this.modalElement);

    const form = this.modalElement.querySelector<HTMLFormElement>("#form-2fa");
    const closeButton =
      this.modalElement.querySelector<HTMLButtonElement>("#close-modal-btn");

    form?.addEventListener("submit", (event) => this.handleVerifySubmit(event));
    closeButton?.addEventListener("click", () => this.close());
    document.addEventListener("keydown", this.handleKeyDownRef);
  }

  public hide() {
    if (this.modalElement) {
      this.modalElement.remove();
      this.modalElement = null;
      document.removeEventListener("keydown", this.handleKeyDownRef);
    }
  }
}

export { TwoFactorAuthModal };
