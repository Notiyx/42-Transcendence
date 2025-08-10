import ft_Notification from "../ft_notification";
import i18next from "../../i18n";
import ft_Context from "../ft_context";
import type { UserCreation } from "../../@types/ft_types";

class RegisterModal {
  private modalElement: HTMLDivElement | null = null;
  private handleKeyDownRef = this.handleKeyDown.bind(this);

  private async handleRegisterSubmit(event: SubmitEvent) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const formData = new FormData(form);
    const email = formData.get("email") as string;
    const username = formData.get("username") as string;
    const password = formData.get("password") as string;
    const picture = formData.get("picture") as string;
    const confirmPassword = formData.get("confirm-password") as string;

    if (password !== confirmPassword) {
      ft_Notification.alert(i18next.t("error.password"));
      return;
    }

    try {
      const userData: UserCreation = {
        userId: "", // Will be set by server
        email,
        username,
        password,
        picture,
        status: 1, // Default online status
        lastLogin: new Date().toISOString(),
        hasDoubleAuth: false,
      };

      ft_Context.onSignup(
        userData,
        (_response) => {
          this.hide();
          ft_Notification.alert(i18next.t("message.newAccount"));
        },
        () => {
          ft_Notification.alert(i18next.t("error.signup"));
          console.error("Registration Error: API failure");
        }
      );
    } catch (error) {
      ft_Notification.alert(String(error));
      console.error("Registration Error:", error);
    }
  }

  private handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      this.hide();
    }
  }

  public show() {
    this.modalElement = document.createElement("div");
    this.modalElement.className =
      "fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center font-mono z-50";
    this.modalElement.innerHTML = `
      <div class="relative bg-slate-800 p-8 rounded-lg shadow-lg border border-cyan-500/20 w-full max-w-sm backdrop-blur-sm">
        <button id="close-register-btn" class="absolute top-2 right-2 text-slate-500 hover:text-white"><svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg></button>
        <h2 class="text-2xl font-bold text-white mb-6">${i18next.t(
          "action.signup"
        )}</h2>
        <form id="register-form" class="space-y-4">
          <input name="username" type="text" required placeholder="${i18next.t(
            "profile.username"
          )}" class="w-full bg-slate-900/50 border border-slate-700 px-3 py-2 text-slate-300 rounded-md focus:border-cyan-400 focus:outline-none">
		  <input name="email" type="email" required placeholder="${i18next.t(
        "profile.email"
      )}" class="w-full bg-slate-900/50 border border-slate-700 px-3 py-2 text-slate-300 rounded-md focus:border-cyan-400 focus:outline-none">
<!--
		  <input name="picture" type="text" required placeholder="${i18next.t(
        "profile.picture",
        "Profile Picture"
      )}" class="w-full bg-slate-900/50 border border-slate-700 px-3 py-2 text-slate-300 rounded-md focus:border-cyan-400 focus:outline-none">
-->
          <input name="password" type="password" required placeholder="${i18next.t(
            "profile.password"
          )}" class="w-full bg-slate-900/50 border border-slate-700 px-3 py-2 text-slate-300 rounded-md focus:border-cyan-400 focus:outline-none">
          <input name="confirm-password" type="password" required placeholder="${i18next.t(
            "profile.passwordConfirm"
          )}" class="w-full bg-slate-900/50 border border-slate-700 px-3 py-2 text-slate-300 rounded-md focus:border-cyan-400 focus:outline-none">
          <button type="submit" class="w-full mt-2 justify-center rounded-md bg-cyan-500/80 py-2 px-4 text-sm font-bold text-slate-900 hover:bg-cyan-400">${i18next.t(
            "action.confirm"
          )}</button>
        </form>
      </div>
    `;
    document.body.appendChild(this.modalElement);

    document
      .getElementById("close-register-btn")
      ?.addEventListener("click", () => this.hide());
    document
      .getElementById("register-form")
      ?.addEventListener("submit", (e) =>
        this.handleRegisterSubmit(e as SubmitEvent)
      );
    document.addEventListener("keydown", this.handleKeyDownRef);
  }

  public hide() {
    this.modalElement?.remove();
    this.modalElement = null;
    document.removeEventListener("keydown", this.handleKeyDownRef);
  }
}

export { RegisterModal };
