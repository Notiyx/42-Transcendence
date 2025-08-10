import ft_Context from "./components/ft_context";
import { ft_Home } from "./pages/ft_home";
import ft_Login from "./pages/ft_login";
import ft_Profile from "./pages/ft_profile";
import ft_Signup from "./pages/ft_signup";
import FriendsPage from "./pages/FriendsPage";
import { EGameType } from "./game/Game";
import ft_GamePage from "./pages/GamePage";
import { TournamentsPage } from "./pages/panel/TournamentsPage";
import { setupWebsocket } from "./components/ft_websocket";

const appContainer = document.querySelector<HTMLDivElement>("#app")!;

async function AppRouter() {
  const path = window.location.pathname;
  //   const token = localStorage.getItem('authToken');
  //   const token = ft_Context.getToken();
  appContainer.innerHTML = "";

  switch (path) {
    case "/":
      if (ft_Context.isLoggedIn()) {
        ft_Profile(appContainer);
      } else {
        new ft_Home(appContainer).render();
      }
      break;
    case "/login":
      ft_Login(appContainer);
      break;
    case "/register":
      ft_Signup(appContainer);
      break;
    case "/profile":
      if (ft_Context.isLoggedIn()) {
        ft_Profile(appContainer);
      } else {
        ft_Login(appContainer);
      }
      break;
    case "/pvp/local":
      if (ft_Context.isLoggedIn()) {
        ft_GamePage(appContainer, EGameType.PVPLOCAL);
      } else {
        ft_Login(appContainer);
      }
      break;
    case "/pvp/remote":
      if (ft_Context.isLoggedIn()) {
        ft_GamePage(appContainer, EGameType.PVPREMOTE);
      } else {
        ft_Login(appContainer);
      }
      break;
    case "/pvp/tournament":
      if (ft_Context.isLoggedIn()) {
        ft_GamePage(appContainer, EGameType.PVPTOURNAMENT);
      } else {
        ft_Login(appContainer);
      }
      break;
    case "/tournaments":
      if (ft_Context.isLoggedIn()) {
        new TournamentsPage(appContainer).render();
      } else {
        ft_Login(appContainer);
      }
      break;
    case "/friends":
      if (ft_Context.isLoggedIn()) {
        new FriendsPage(appContainer).render();
      } else {
        ft_Login(appContainer);
      }
      break;
    default:
      if (ft_Context.isLoggedIn()) {
        ft_Profile(appContainer);
      } else {
        new ft_Home(appContainer).render();
      }
      break;
  }
}

function switchPage(url: string) {
  const newUrl = url.startsWith("/") ? url : `/${url}`;
  history.pushState(null, "", newUrl);
  AppRouter();
}

window.addEventListener("popstate", AppRouter);
window.addEventListener("navigate", (e) => {
  const page = (e as CustomEvent).detail.page;
  switchPage(page);
});

function onLoginFailure() {
  ft_Context.onLogout();
  AppRouter();
  switchPage("/");
}

const token = ft_Context.getToken();
if (token && ft_Context.getUsername()) {
  ft_Context.onLogin(
    {
      login: ft_Context.getUsername(),
      password: "*****",
      token: token,
    },
    (response) => {
      AppRouter();
    },
    () => {
      onLoginFailure();
    },
  );
} else {
  AppRouter();
}

export { switchPage };
