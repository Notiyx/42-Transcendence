import ft_Notification from "../ft_notification";
import i18next from "../../i18n";
import ft_Context from "../ft_context";
import type { TypeUser } from "../../@types/ft_types";
import ft_api from "../ft_axios";

class ProfilePictureModal {
  private modalElement: HTMLDivElement | null = null;

  private user: TypeUser | null = null;

  private handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const formData = new FormData(form);

    const picture = (document.getElementById("picture-img") as HTMLImageElement)
      .src;
    const username = formData.get("username") as string;
    const email = formData.get("email") as string;

    if (ft_Context.hasInvalidChar(username)) {
      ft_Notification.alert("error.invalidCharacter", "error");
      return;
    }

    ft_api.user
      .update({
        userId: this.user!.id,
        username: username,
        email: email,
        picture: picture,
        password: "*****",
        status: this.user!.status,
        lastLogin: this.user!.lastLogin,
        hasDoubleAuth: this.user!.hasDoubleAuth,
      })
      .then((response) => {
        const image = document.getElementById(
          "profile-main-picture",
        ) as HTMLImageElement;
        const username = document.getElementById(
          "profile-main-username",
        ) as HTMLElement;

        image.src = response.picture;
        username.textContent = response.username;
        ft_Context.setUsername(response.username);
        ft_Notification.alert("Profile updated!", "success");
      })
      .catch(() => {
        console.error("=> failed to update user information");
      });
    this.hide();
  }

  private handleImageChange() {
    const img = document.getElementById("picture-img") as HTMLImageElement;
    const input = document.getElementById("picture-input") as HTMLInputElement;

    const reader = new FileReader();
    reader.addEventListener(
      "load",
      () => {
        const source = reader.result as string;
        img.src = source;
      },
      false,
    );
    if (input.files && input.files[0]) {
      if (input.files[0].size > 1024000) {
        console.error("file too large");
        ft_Notification.alert("error.tooLarge", "error");
      } else {
        reader.readAsDataURL(input.files[0]);
      }
    }
  }

  public show() {
    ft_Context.onCurrentUser((user) => {
      this.user = user;
      this.displayModal();
    });
  }

  private displayModal() {
    this.modalElement = document.createElement("div");
    this.modalElement.className =
      "fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center font-mono z-[60]";
    this.modalElement.innerHTML = `
      <div class="relative bg-slate-800 p-8 rounded-lg shadow-lg border border-cyan-500/20 w-full max-w-sm">
        <button id="close-pic-modal-btn" class="absolute top-3 right-3 text-slate-500 hover:text-white">&times;</button>
        <h2 class="text-2xl font-bold text-white mb-6">${i18next.t(
          "profile.information",
        )}</h2>
        <form id="pic-form" class="space-y-4 flex flex-col justify-center items-center">
			    <div>
            <img id="picture-img" src="${
              this.user?.picture
            }" class="object-cover w-32 sm:w-44 lg:w-56 aspect-square rounded-full border overflow-hidden"></img>
            <input id="picture-input" name="image-url" type="file" accept="image/png, image/jpeg" class="hidden"></input>
          </div>
<!--
          <input type="url" name="avatar-url" required placeholder="${i18next.t(
            "profile.picture.placeholder",
          )}" class="w-full bg-slate-900/50 border border-slate-700 px-3 py-2 text-slate-300 rounded-md focus:border-cyan-400 focus:outline-none"/>
-->
          <input type="text" name="username" maxlength="12" required placeholder="${i18next.t(
            "profile.username",
          )}" value="${
            this.user?.username
          }" class="w-full bg-slate-900/50 border border-slate-700 px-3 py-2 text-slate-300 rounded-md focus:border-cyan-400 focus:outline-none"/>
          <input type="email" name="email" required placeholder="${i18next.t(
            "profile.email",
          )}" value=${
            this.user?.email
          } class="w-full bg-slate-900/50 border border-slate-700 px-3 py-2 text-slate-300 rounded-md focus:border-cyan-400 focus:outline-none"/>
          <button type="submit" class="w-full mt-2 p-3 rounded-lg bg-cyan-500/80 hover:bg-cyan-400 text-slate-900 font-bold">${i18next.t(
            "action.update",
          )}</button>
        </form>
      </div>
    `;
    document.body.appendChild(this.modalElement);
    document
      .getElementById("close-pic-modal-btn")
      ?.addEventListener("click", () => this.hide());
    document
      .getElementById("pic-form")
      ?.addEventListener("submit", (e) => this.handleSubmit(e as SubmitEvent));

    const input = document.getElementById("picture-input");
    input?.addEventListener("change", () => this.handleImageChange());
    document.getElementById("picture-img")?.addEventListener("click", () => {
      input?.click();
    });
  }

  public hide() {
    this.modalElement?.remove();
  }
}

export { ProfilePictureModal };
