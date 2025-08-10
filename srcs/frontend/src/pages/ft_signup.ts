import { v4 as uuidv4 } from "uuid";
// const defaultPictureUrl = "https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp";
import { EnumUserStatus, type UserCreation } from "../@types/ft_types.d";
import ft_Context from "../components/ft_context";
import ft_Notification from "../components/ft_notification";
import { switchPage } from "../main";
import i18next from "../i18n";

class ft_RegisterPage {
  private appContainer: HTMLDivElement;

  constructor(appContainer: HTMLDivElement) {
    this.appContainer = appContainer;
  }

  private async handleRegisterSubmit(event: SubmitEvent) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const formData = new FormData(form);
    const email = formData.get("email") as string;
    const username = formData.get("username") as string;
    const password = formData.get("password") as string;
    // const pictureUrl = (formData.get("picture") as string) || defaultPictureUrl;
    const pictureUrl = "https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp";
    const confirmPassword = formData.get("confirm-password") as string;

    if (password !== confirmPassword) {
      ft_Notification.alert("error.password", "error");
      return;
    }

    try {
      const userId = uuidv4();

      if (ft_Context.hasInvalidChar(username)) {
        ft_Notification.alert("error.invalidCharacter", "error");
        return;
      }

      const newProfile: UserCreation = {
        userId: userId,
        picture: pictureUrl,
        username: username,
        email: email,
        password: password,
        status: EnumUserStatus.ONLINE,
        lastLogin: new Date().toISOString(),
        hasDoubleAuth: false,
      };

      ft_Context.onSignup(
        newProfile,
        (response) => {
          console.log("sign up success");
          ft_Context.setUsername(response.username);
          ft_Context.onLogin(
            {
              login: newProfile.username,
              password: newProfile.password,
            },
            () => {
              ft_Context.setLoggedIn();
              switchPage("/profile");
            },
            () => {
              ft_Notification.alert("error.signup", "error");
            }
          );
        },
        () => {
          ft_Notification.alert("error.usedLogin", "error");
        }
      );
    } catch (error) {
      ft_Notification.alert("error.signup", "error");
      console.error("Registration Error:", error);
    }
  }

  public render() {
    this.appContainer.innerHTML = "";

    const switcherContainer = document.createElement("div");
    switcherContainer.className = "absolute top-4 right-4";
    this.appContainer.appendChild(switcherContainer);

    const mainContainer = document.createElement("div");
    mainContainer.className =
      "min-h-screen flex flex-col items-center justify-center font-mono";

    const formBox = document.createElement("div");
    formBox.className =
      "w-full max-w-sm p-8 space-y-6 bg-slate-800/60 rounded-lg border border-cyan-400/20 shadow-lg backdrop-blur-sm";

    const title = document.createElement("h1");
    title.className =
      "text-3xl font-bold text-center text-cyan-300 tracking-widest shadow-glow-cyan animate-pulse";
    title.textContent = i18next.t("register.title");

    const form = document.createElement("form");
    form.id = "register-form";
    form.className = "space-y-4";
    form.innerHTML = `
      <input name="username" type="text" maxlength="12" required placeholder="${i18next.t(
        "placeholder.username"
      )}" class="new-input">
      <input name="email" type="email" required placeholder="${i18next.t(
        "placeholder.email"
      )}" class="new-input">
<!--
	  <input name="picture" type="text" placeholder="${i18next.t(
      "placeholder.profilePictureUrl"
    )}" class="new-input">
-->
      <input name="password" type="password" required placeholder="${i18next.t(
        "placeholder.password"
      )}" class="new-input">
      <input name="confirm-password" type="password" required placeholder="${i18next.t(
        "placeholder.confirmPassword"
      )}" class="new-input">
      <button type="submit" class="w-full mt-2 justify-center rounded-md bg-cyan-500/80 py-2 px-4 text-sm font-bold text-slate-900 hover:bg-cyan-400">${i18next.t(
        "action.confirm"
      )}</button>
    `;

    const homeLinkContainer = document.createElement("div");
    homeLinkContainer.className = "text-center";

    const homeLink = document.createElement("a");
    homeLink.href = "/";
    homeLink.id = "back-home";
    homeLink.className = "text-sm text-cyan-400 hover:underline";
    homeLink.textContent = i18next.t("action.back");

    const loginLinkContainer = document.createElement("div");
    loginLinkContainer.className = "text-center pt-2";

    const loginLink = document.createElement("a");
    loginLink.href = "/login";
    loginLink.id = "go-login";
    loginLink.className = "text-sm text-cyan-400 hover:underline";
    loginLink.textContent = i18next.t("register.alreadyAccount");

    homeLinkContainer.appendChild(homeLink);
    loginLinkContainer.appendChild(loginLink);

    formBox.appendChild(title);
    formBox.appendChild(form);
    formBox.appendChild(homeLinkContainer);
    formBox.appendChild(loginLinkContainer);
    mainContainer.appendChild(formBox);
    this.appContainer.appendChild(mainContainer);

    // Event listeners
    form.addEventListener("submit", (e) =>
      this.handleRegisterSubmit(e as SubmitEvent)
    );
    homeLink.addEventListener("click", (e) => {
      e.preventDefault();
      switchPage("/");
    });
    loginLink.addEventListener("click", (e) => {
      e.preventDefault();
      switchPage("/login");
    });
  }
}

function ft_Signup(appContainer: HTMLDivElement) {
  const registerPage = new ft_RegisterPage(appContainer);
  registerPage.render();
  return registerPage;
}

export default ft_Signup;
