import ft_Context from "../components/ft_context";
import { type TypeLoginResponse } from "../@types/ft_types.d";
import { jwtDecode } from "jwt-decode";
import ft_Notification from "../components/ft_notification";
import { switchPage } from "../main";
import i18next from "../i18n";
import { TwoFactorAuthModal } from "../components/modals/TwoFactorAuthModal";
import { GoogleUsernameModal } from "../components/modals/GoogleUsernameModal";
import ft_api from "../components/ft_axios";

declare global {
  interface Window {
    google: any;
  }
}

const googleIconSvg = `
	<svg class="w-6 h-6 mr-3" viewBox="0 0 48 48">
		<path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"></path>
		<path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"></path>
		<path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"></path>
		<path fill="#1976D2" d="M43.611,20.083l-0.011-0.004H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571l6.19,5.238C39.904,36.213,44,30.638,44,24C44,22.659,43.862,21.35,43.611,20.083z"></path>
	</svg>
`;

class ft_LoginPage {
  private appContainer: HTMLDivElement;

  constructor(appContainer: HTMLDivElement) {
    this.appContainer = appContainer;
  }

  private async handleCredentialsSubmit(event: SubmitEvent) {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const formData = new FormData(form);
    const username = formData.get("username") as string;
    const password = formData.get("password") as string;

    try {
      ft_Context.onLogin(
        {
          login: username,
          password: password,
        },
        (response: TypeLoginResponse) => {
          ft_Context.onUser(
            (response2) => {
              if (response2.hasDoubleAuth) {
                const twoFAModal = new TwoFactorAuthModal(() => {
                  ft_Context.setLoggedIn();
                  switchPage("/profile");
                });
                twoFAModal.show(response2.username);
              } else {
                ft_Context.setLoggedIn();
                ft_Context.setToken(response.token);
                ft_Context.setUsername(response.login);
                switchPage("/profile");
              }
            },
            () => {
              ft_Notification.alert("message.invalidLogin", "error");
            }
          );
        },
        () => {
          ft_Notification.alert("message.invalidLogin", "error");
          console.error("login failed");
        }
      );
    } catch (error) {
      ft_Notification.alert("message.invalidLogin", "error");
      console.error("Login Error:", error);
    }
  }

  private handleGoogleLogin() {

    if (!window.google) {
      console.error("Google library not loaded");
      ft_Notification.alert(i18next.t("error.googleNotAvailable"), "error");
      return;
    }

    try {
      const IDGoogle = import.meta.env.VITE_GOOGLE_CLIENT_ID;
      window.google.accounts.id.initialize({
        client_id: IDGoogle,
        callback: (response: { credential: string }) => {
          const token = response.credential;
          const data = jwtDecode(token) as {
            sub: string;
            email: string;
            name: string;
            picture: string;
          };
          ft_api.user.loginWithGoogle({ email: data.email })
            .then((backendResponse: TypeLoginResponse) => {
              ft_Context.setToken(backendResponse.token);
              ft_Context.setUsername(backendResponse.login);
              ft_Context.onUser(
                (response2) => {
                  if (response2.hasDoubleAuth) {
                    const twoFAModal = new TwoFactorAuthModal(() => {
                      ft_Context.setLoggedIn();
                      switchPage("/profile");
                    });
                    twoFAModal.show(response2.username);
                  } else {
                    ft_Context.setLoggedIn();
                    switchPage("/profile");
                  }
                },
                () => {
                  ft_Notification.alert("message.invalidLogin", "error");
                }
              );
            })
            .catch(() => {
              const usernameModal = new GoogleUsernameModal((username: string) => {
                ft_api.user.createWithGoogle({ 
                  email: data.email,
                  username,
                  name: data.name,
                  picture: data.picture
                })
                  .then((backendResponse: TypeLoginResponse) => {
                    ft_Context.setToken(backendResponse.token);
                    ft_Context.setUsername(backendResponse.login);
                    
                    ft_Context.onUser(
                      (response2) => {
                        if (response2.hasDoubleAuth) {
                          const twoFAModal = new TwoFactorAuthModal(() => {
                            ft_Context.setLoggedIn();
                            switchPage("/profile");
                            ft_Notification.alert(i18next.t("message.accountCreatedSuccessfully"), "success");
                          });
                          twoFAModal.show(response2.username);
                        } else {
                          ft_Context.setLoggedIn();
                          switchPage("/profile");
                          ft_Notification.alert(i18next.t("message.accountCreatedSuccessfully"), "success");
                        }
                      },
                      () => {
                        ft_Notification.alert(i18next.t("error.getUserData"), "error");
                      }
                    );
                  })
                  .catch((error) => {
                    console.error("Failed to create account:", error);
                    ft_Notification.alert(i18next.t("error.createAccount"), "error");
                  });
              });
              usernameModal.show(data);
            });
        },
        auto_select: false,
        cancel_on_tap_outside: false
      });
      
      window.google.accounts.id.prompt((notification: any) => {
        if (notification.isNotDisplayed()) {
          this.renderGoogleButton();
        }
      });
    } catch (error) {
      ft_Notification.alert(i18next.t("error.googleLoginError"), "error");
    }
  }

  private renderGoogleButton() {
    const googleDiv = document.createElement("div");
    googleDiv.id = "google-signin-button";
    googleDiv.style.position = "fixed";
    googleDiv.style.top = "50%";
    googleDiv.style.left = "50%";
    googleDiv.style.transform = "translate(-50%, -50%)";
    googleDiv.style.zIndex = "9999";
    document.body.appendChild(googleDiv);

    if (window.google?.accounts?.id?.renderButton) {
      window.google.accounts.id.renderButton(googleDiv, {
        theme: "outline",
        size: "large",
        type: "standard",
        text: "signin_with",
        shape: "rectangular",
        logo_alignment: "left",
        width: 250
      });
    }

    setTimeout(() => {
      if (googleDiv.parentNode) {
        googleDiv.remove();
      }
    }, 10000);
  }

  public render() {
    if (ft_Context.isLoggedIn()) {
      switchPage("/profile");
      return;
    }

    this.appContainer.innerHTML = "";

    const mainContainer = document.createElement("div");
    mainContainer.className =
      "min-h-screen flex flex-col items-center justify-center font-mono relative";

    const switcherContainer = document.createElement("div");
    switcherContainer.className = "absolute top-4 right-4";
    mainContainer.appendChild(switcherContainer);

    const formBox = document.createElement("div");
    formBox.className =
      "w-full max-w-sm p-8 space-y-6 bg-slate-800/60 rounded-lg border border-cyan-400/20 shadow-lg backdrop-blur-sm";

    const title = document.createElement("h1");
    title.className =
      "text-3xl font-bold text-center text-cyan-300 tracking-widest shadow-glow-cyan animate-pulse";
    title.textContent = i18next.t("action.login");

    const form = document.createElement("form");
    form.className = "space-y-6";
    form.innerHTML = `
			<div class="space-y-4">
				<input id="username" name="username" maxlength="12" type="text" required class="relative block w-full bg-slate-900/50 border border-slate-700 px-3 py-2 text-slate-300 placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-0 sm:text-sm rounded-md" placeholder="${i18next.t(
          "placeholder.username"
        )}">
				<input id="password" name="password" type="password" required class="relative block w-full bg-slate-900/50 border border-slate-700 px-3 py-2 text-slate-300 placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-0 sm:text-sm rounded-md" placeholder="${i18next.t(
          "placeholder.password"
        )}">
			</div>
			<div class="space-y-3">
				<button type="submit" class="w-full justify-center rounded-md bg-cyan-500/80 py-2 px-4 text-sm font-bold text-slate-900 hover:bg-cyan-400">
					Sign In
				</button>
			</div>
		`;

    const separator = document.createElement("div");
    separator.className = "flex items-center text-slate-600";
    separator.innerHTML = `
			<span class="h-px flex-1 bg-slate-700"></span>
			<span class="px-4 text-xs font-normal">or</span>
			<span class="h-px flex-1 bg-slate-700"></span>
		`;

    const googleButton = document.createElement("button");
    googleButton.type = "button";
    googleButton.className =
      "w-full flex items-center justify-center rounded-md border border-slate-700 bg-slate-800 py-2 px-4 text-sm font-medium text-slate-300 hover:bg-slate-700";
    googleButton.innerHTML =
      googleIconSvg + `<span>${i18next.t("action.google")}</span>`;

    const registerButton = document.createElement("button");
    registerButton.type = "button";
    registerButton.id = "register-btn";
    registerButton.className =
      "w-full justify-center rounded-md border border-cyan-500 py-2 px-4 text-sm font-medium text-cyan-400 hover:bg-cyan-500/20";
    registerButton.textContent = i18next.t("action.signup");
    registerButton.addEventListener("click", () => {
      switchPage("/register");
    });

    const homeLinkContainer = document.createElement("div");
    homeLinkContainer.className = "text-center pt-4";

    const homeButton = document.createElement("button");
    homeButton.type = "button";
    homeButton.className =
      "text-sm text-cyan-400 hover:underline bg-transparent border-0 cursor-pointer";
    homeButton.textContent = i18next.t("action.back");
    homeButton.addEventListener("click", () => {
      switchPage("/");
    });
    homeLinkContainer.appendChild(homeButton);

    form.addEventListener("submit", (event) =>
      this.handleCredentialsSubmit(event)
    );
    googleButton.addEventListener("click", () => this.handleGoogleLogin());

    const checkGoogleReady = () => {
      if (window.google?.accounts?.id) {
        console.log("Google SDK is ready");
        googleButton.style.opacity = "1";
      } else {
        console.log("Google SDK not ready yet");
        googleButton.style.opacity = "0.5";
        setTimeout(checkGoogleReady, 500);
      }
    };
    
    setTimeout(checkGoogleReady, 100);

    formBox.appendChild(title);
    formBox.appendChild(form);
    formBox.appendChild(separator);
    formBox.appendChild(googleButton);
    formBox.appendChild(registerButton);
    formBox.appendChild(homeLinkContainer);
    mainContainer.appendChild(formBox);
    this.appContainer.appendChild(mainContainer);
  }
}

function ft_Login(appContainer: HTMLDivElement) {
  const loginPage = new ft_LoginPage(appContainer);
  loginPage.render();
  return loginPage;
}

export default ft_Login;
