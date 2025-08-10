import ft_Context from "../../components/ft_context";
import i18next from "../../i18n";
import { switchPage } from "../../main";

class GameLauncherPanel {
  public render(): HTMLElement {
    const panel = document.createElement("div");
    panel.className = "flex flex-col h-full";

    panel.innerHTML = `
      <h3 class="text-xl font-bold text-white flex-shrink-0">${i18next.t(
        "game.launcher",
        "Game Launcher"
      )}</h3>
<!--      
      <div class="flex-grow flex items-center justify-center my-4">
        <button class="group relative px-12 py-6 rounded-lg text-white font-bold text-lg bg-slate-800 border-2 border-fuchsia-500/50 hover:border-fuchsia-400 transition-all duration-300">
          <span class="absolute -inset-1 rounded-lg bg-gradient-to-r from-fuchsia-600 to-cyan-400 opacity-0 blur-lg group-hover:opacity-75 transition-opacity duration-300"></span>
          <span class="relative">${i18next.t(
            "game.find_match",
            "Find a match"
          )}</span>
        </button>
      </div>
-->
      <div class="grid grid-cols-3 gap-2 sm:gap-4 text-center text-sm flex-shrink-0">
        <button id="game-local" class="group relative p-3 rounded-lg text-white font-bold bg-slate-800 border-2 border-fuchsia-500/50 hover:border-fuchsia-400 transition-all duration-300">
          <span class="absolute -inset-1 rounded-lg bg-gradient-to-r from-fuchsia-600 to-cyan-400 opacity-0 blur-lg group-hover:opacity-75 transition-opacity duration-300"></span>
          <span class="relative text-cyan-400">${i18next.t("game.local", "VS AI")}</span>
        </button>
        <button id="game-remote" class="group relative p-3 rounded-lg text-white font-bold bg-slate-800 border-2 border-fuchsia-500/50 hover:border-fuchsia-400 transition-all duration-300">
          <span class="absolute -inset-1 rounded-lg bg-gradient-to-r from-fuchsia-600 to-cyan-400 opacity-0 blur-lg group-hover:opacity-75 transition-opacity duration-300"></span>
          <span class="relative text-cyan-400">${i18next.t(
            "game.remote",
            "1v1 Local"
          )}</span>
        </button>
        <button id="game-tournament" class="group relative p-3 rounded-lg text-white font-bold bg-slate-800 border-2 border-fuchsia-500/50 hover:border-fuchsia-400 transition-all duration-300">
          <span class="absolute -inset-1 rounded-lg bg-gradient-to-r from-fuchsia-600 to-cyan-400 opacity-0 blur-lg group-hover:opacity-75 transition-opacity duration-300"></span>
          <span class="relative text-cyan-400">${i18next.t("game.tournament", "Local Tournament")}</span>
        </button>
      </div>
    `;

    panel.querySelector("#game-local")?.addEventListener("click", () => {
      console.log("start local pvp");
      switchPage("/pvp/local");
    });

    panel.querySelector("#game-remote")?.addEventListener("click", () => {
      console.log("start remote pvp");
	  ft_Context.clearInviteRemote();
      switchPage("pvp/remote");
    });

    panel.querySelector("#game-tournament")?.addEventListener("click", () => {
      switchPage("/tournaments");
    });
    return panel;
  }
}

export { GameLauncherPanel };
