import i18next from "../../i18n";
import ft_api from "../ft_axios";
import ft_Context from "../ft_context";
import ft_Notification from "../ft_notification";

class QRCodeModal {
  private modalElement: HTMLDivElement | null = null;

  private handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      this.hide();
    }
  }

  public show(qrCodeDataUrl: string) {
    this.modalElement = document.createElement("div");
    this.modalElement.className =
      "fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center font-mono z-[60]";
    this.modalElement.innerHTML = `
      <div class="relative bg-slate-800 p-8 rounded-lg shadow-lg border border-cyan-500/20 w-full max-w-sm text-center">
        <h2 class="text-2xl font-bold text-white mb-4">${i18next.t("modal.qr.title")}</h2>
        <p class="text-slate-400 mb-6">${i18next.t("modal.qr.subtitle")}</p>
        <img src="${qrCodeDataUrl}" alt="2FA QR Code" class="mx-auto border-4 border-white rounded-lg mb-6">
        <div class="mb-6">
          <label class="block text-slate-300 text-sm font-bold mb-2">${i18next.t("modal.twofa.verify")}</label>
          <input id="input-code" type="text" maxlength="6" placeholder="000000" class="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-center text-lg font-mono focus:outline-none focus:border-cyan-400">
        </div>
        <button id="close-qr-modal-btn" class="w-full p-3 rounded-lg bg-cyan-500/80 hover:bg-cyan-400 text-slate-900 font-bold">${i18next.t("action.confirm")}</button>
      </div>
    `;
    document.body.appendChild(this.modalElement);
    document.addEventListener("keydown", this.handleKeyDown.bind(this), { once: true });

    const input = document.getElementById("input-code") as HTMLInputElement;
    document.getElementById("close-qr-modal-btn")?.addEventListener("click", () => {
      const code = input.value.trim();
      if (!code || code.length !== 6) {
        ft_Notification.alert("error.invalidCode", 'error');
        return;
      }

      ft_api.user.verify2fa({ login: ft_Context.getUsername(), code: code })
        .then(() => {
          ft_Notification.alert("settings.2faEnabled", 'success');
          ft_api.user.updateDoubleAuth({
            username: ft_Context.getUsername(),
            hasDoubleAuth: true,
          });
          this.hide();
        })
        .catch(() => {
          ft_Notification.alert("error.invalidCode", 'error');
        });
    });
  }

  public hide() {
    this.modalElement?.remove();
    this.modalElement = null;
  }
}

export { QRCodeModal };
