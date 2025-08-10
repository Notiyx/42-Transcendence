import ft_Notification from "../ft_notification";
import i18next from "../../i18n";
import { ChangePasswordModal } from "./ChangePasswordModal";
import { ProfilePictureModal } from "./ProfilePictureModal";
import { QRCodeModal } from "./QRCodeModal";
import { TwoFactorAuthModal } from "./TwoFactorAuthModal";
import ft_api from "../ft_axios";
import ft_Context from "../ft_context";
import { switchPage } from "../../main";
import type { TypeUser, UserCreation } from "../../@types/ft_types";

class SettingsModal {
  private modalElement: HTMLDivElement | null = null;
  private profilePictureModal: ProfilePictureModal;
  private changePasswordModal: ChangePasswordModal;
  private qrCodeModal: QRCodeModal;
  private twoFactorAuthModal: TwoFactorAuthModal;
  private handleKeyDownRef = this.handleKeyDown.bind(this);
  private user: TypeUser | null = null;

  constructor() {
    this.profilePictureModal = new ProfilePictureModal();
    this.changePasswordModal = new ChangePasswordModal();
    this.qrCodeModal = new QRCodeModal();
    this.twoFactorAuthModal = new TwoFactorAuthModal(() => {});
  }

  private async handleToggle2FA(
    button: HTMLButtonElement,
    circle: HTMLSpanElement,
  ) {
    if (!this.user) {
      return;
    }

    const updateProfile: UserCreation = {
      userId: this.user.id,
      username: this.user.username,
      email: this.user.email,
      picture: this.user.picture,
      password: "*****",
      status: this.user.status,
      lastLogin: this.user.lastLogin,
      hasDoubleAuth: this.user.hasDoubleAuth,
    };

    if (updateProfile.hasDoubleAuth) {
      this.twoFactorAuthModal = new TwoFactorAuthModal(() => {
        ft_api.user
          .disable2fa({ login: ft_Context.getUsername() })
          .then(() => {
            updateProfile.hasDoubleAuth = false;
            ft_Context.onUpdateUser(
              updateProfile,
              () => {
                button.classList.remove("bg-cyan-500");
                circle.classList.remove("translate-x-6");
                this.user!.hasDoubleAuth = false;
                ft_Notification.alert("2FA disabled successfully!", "success");
              },
              () => {
                ft_Notification.alert("Failed to update user", "error");
              },
            );
          })
          .catch(() => {
            ft_Notification.alert("Failed to disable 2FA", "error");
          });
      });
      this.twoFactorAuthModal.show(ft_Context.getUsername());
    } else {
      try {
        updateProfile.hasDoubleAuth = true;
        ft_Context.onUpdateUser(
          updateProfile,
          () => {
            this.user!.hasDoubleAuth = true;
            ft_api.user
              .enable2fa({ login: ft_Context.getUsername() })
              .then((value) => {
                button.classList.add("bg-cyan-500");
                circle.classList.add("translate-x-6");
                this.qrCodeModal.show(value.qrCode);
                ft_Notification.alert("message.twoFactorEnabled");
              })
              .catch(() => {
                console.error(`=> failed to fetch 2FA`);
              });
          },
          () => {},
        );
      } catch (error) {
        ft_Notification.alert(String(error));
      }
    }
  }

  private handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      this.hide();
    }
  }

  public show() {
    ft_Context.onCurrentUser(
      (user) => {
        this.user = user;
        this.displayModal();
      },
      () => {
        console.error(`=> failed to fetch data for current user`);
      },
    );
  }

  private displayModal() {
    this.modalElement = document.createElement("div");
    this.modalElement.className =
      "fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center font-mono z-50";
    this.modalElement.innerHTML = `
      <div class="relative bg-slate-800 p-8 rounded-lg shadow-lg border border-cyan-500/20 w-full max-w-md">
        <button id="close-settings-btn" class="absolute top-3 right-3 text-slate-500 hover:text-white">&times;</button>
        <h2 class="text-2xl font-bold text-white mb-6">${i18next.t(
          "modal.settings.title",
        )}</h2>
        <div class="space-y-4">
          <div class="flex items-center justify-between p-4 bg-slate-700/50 rounded-lg">
            <label class="text-slate-300">${i18next.t(
              "modal.settings.enable_2fa",
            )}</label>
            <button id="2fa-toggle" class="w-14 h-8 rounded-full bg-slate-900 flex items-center p-1 transition-colors duration-300">
              <span id="2fa-toggle-circle" class="w-6 h-6 rounded-full bg-white shadow-md transform transition-transform duration-300"></span>
            </button>
          </div>
          <button id="change-pic-btn" class="w-full text-left p-4 rounded-lg bg-slate-700/50 hover:bg-slate-700 text-slate-300">${i18next.t(
            "action.modify",
          )}</button>
          <button id="change-pass-btn" class="w-full text-left p-4 rounded-lg bg-slate-700/50 hover:bg-slate-700 text-slate-300">${i18next.t(
            "modal.settings.change_password",
          )}</button>
		  <button id="delete-account" class="w-full text-left p-4 rounded-lg bg-slate-700/50 text-red-400 hover:bg-red-500/20">${i18next.t(
        "action.deleteAccount",
      )}</buton>
        </div>
      </div>
    `;
    document.body.appendChild(this.modalElement);

    const toggleButton = document.getElementById(
      "2fa-toggle",
    ) as HTMLButtonElement;
    const toggleCircle = document.getElementById(
      "2fa-toggle-circle",
    ) as HTMLSpanElement;

    if (this.user?.hasDoubleAuth == true) {
      toggleCircle.classList.add("translate-x-6");
    }

    document
      .getElementById("close-settings-btn")
      ?.addEventListener("click", () => this.hide());
    document
      .getElementById("change-pic-btn")
      ?.addEventListener("click", () => this.profilePictureModal.show());
    document
      .getElementById("change-pass-btn")
      ?.addEventListener("click", () =>
        this.changePasswordModal.show(this.user!.id),
      );
    document.getElementById("delete-account")?.addEventListener("click", () => {
      ft_api.user
        .delete(this.user!.id)
        .then(() => {
          ft_Notification.alert("message.accountDeleted");
          ft_Context.setLoggedOut();
          ft_Context.clearCache();
          this.hide();
          switchPage("/");
        })
        .catch(() => {
          console.error("failed to delete current account");
        });
    });
    toggleButton?.addEventListener("click", () =>
      this.handleToggle2FA(toggleButton, toggleCircle),
    );
    document.addEventListener("keydown", this.handleKeyDownRef);
  }

  public hide() {
    this.modalElement?.remove();
    this.modalElement = null;
    document.removeEventListener("keydown", this.handleKeyDownRef);
  }
}

export { SettingsModal };
