import i18next from "../../i18n";
import ft_api from "../ft_axios";
import ft_Notification from "../ft_notification";

class ChangePasswordModal {
  private modalElement: HTMLDivElement | null = null;
  private userId: string | null = null;

  private handleSubmit(event: SubmitEvent) {
    event.preventDefault();

    const form = event.target as HTMLFormElement;
    const formData = new FormData(form);
    const passOld = formData.get("old-password") as string;
    const passNew = formData.get("new-password") as string;
    const passAgain = formData.get("confirm-password") as string;

    if (passNew !== passAgain) {
      ft_Notification.alert("error.differentPassword", "warning");
      return;
    }
    if (passOld === passNew) {
      ft_Notification.alert("error.samePassword", "warning");
      return;
    }
    if (this.userId) {
      ft_api.user
        .password({
          userId: this.userId,
          old_password: passOld,
          new_password: passNew,
        })
        .then(() => {
          ft_Notification.alert("Password changed successfully!", "success");
          this.hide();
        })
        .catch(() => {
          ft_Notification.alert("error.password", "error");
        });
    }
  }

  public show(userId: string) {
    this.userId = userId;
    this.modalElement = document.createElement("div");
    this.modalElement.className =
      "fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center font-mono z-[60]";
    this.modalElement.innerHTML = `
      <div class="relative bg-slate-800 p-8 rounded-lg shadow-lg border border-cyan-500/20 w-full max-w-sm">
        <button id="close-pass-modal-btn" class="absolute top-3 right-3 text-slate-500 hover:text-white">&times;</button>
        <h2 class="text-2xl font-bold text-white mb-6">${i18next.t(
          "modal.password.title"
        )}</h2>
        <form id="pass-form" class="space-y-4">
          <input type="password" name="old-password" required placeholder="${i18next.t(
            "profile.passwordOld"
          )}" class="w-full bg-slate-900/50 border border-slate-700 px-3 py-2 text-slate-300 rounded-md">
          <input type="password" name="new-password" required placeholder="${i18next.t(
            "profile.passwordNew"
          )}" class="w-full bg-slate-900/50 border border-slate-700 px-3 py-2 text-slate-300 rounded-md">
          <input type="password" name="confirm-password" required placeholder="${i18next.t(
            "profile.passwordConfirm"
          )}" class="w-full bg-slate-900/50 border border-slate-700 px-3 py-2 text-slate-300 rounded-md">
          <button type="submit" class="w-full mt-2 p-3 rounded-lg bg-cyan-500/80 hover:bg-cyan-400 text-slate-900 font-bold">${i18next.t(
            "action.update"
          )}</button>
        </form>
      </div>
    `;
    document.body.appendChild(this.modalElement);
    document
      .getElementById("close-pass-modal-btn")
      ?.addEventListener("click", () => this.hide());
    document
      .getElementById("pass-form")
      ?.addEventListener("submit", (e) => this.handleSubmit(e as SubmitEvent));
  }

  public hide() {
    this.modalElement?.remove();
  }
}

export { ChangePasswordModal };
