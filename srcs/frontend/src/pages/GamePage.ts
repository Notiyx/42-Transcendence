import {
  EnumMessageType,
  EnumWebSocketType,
  type TypeMessage,
  type TypeUser,
  type WebSocketType,
} from "../@types/ft_types.d";
import ft_Context from "../components/ft_context";
import ft_Notification from "../components/ft_notification";
import { EGameType } from "../game/Game";
import ft_Play from "./ft_play";
import i18next from "../i18n";
import { LiveChatPanel } from "./panel/LiveChatPanel";
import { switchPage } from "../main";
import { getWebSocket } from "../components/ft_websocket";
import ft_api from "../components/ft_axios";

class GamePage {
  private appContainer: HTMLDivElement;
  private user: TypeUser | null = null;
  private gameType: EGameType;

  constructor(appContainer: HTMLDivElement, gameType: EGameType) {
    this.appContainer = appContainer;
    this.gameType = gameType;

    LiveChatPanel.getInstance();

    ft_Context.onCurrentUser(
      (user: TypeUser) => {
        this.user = user;
        this.render();
      },
      () => {
        ft_Notification.alert("error.getUser", "error");
        ft_Context.setLoggedOut();
        switchPage("/");
      },
    );
  }

  private sendInvite(gameId: string): void {
    console.log(`gameId ${gameId}`);
    const ws = getWebSocket();
    if (ws) {
      const message: TypeMessage = {
        id: Date.now().toString(),
        picture: "",
        authorId: this.user!.username,
        recipientId: "",
        content: gameId,
        date: new Date().toISOString(),
        type: EnumMessageType.PLAY,
      };

      const websocketMessage: WebSocketType = {
        websockettype: EnumWebSocketType.CHAT,
        content: message,
      };

      ws.send(JSON.stringify(websocketMessage));
    }
  }

  private get gameTypeString(): string {
    switch (this.gameType) {
      case EGameType.PVPLOCAL:
        return "game.local";
      case EGameType.PVPREMOTE:
        return "game.remote";
      case EGameType.PVPTOURNAMENT:
        return "game.tournament";
      default:
        return "error.error";
    }
  }

  private createInviteButton() {
    if (ft_Context.isInviteRemote()) return ``;
    return `
      <button id="invite-btn" class="px-4 py-2 text-sm rounded-lg bg-green-600/50 hover:bg-green-600 border border-green-500 hover:border-green-400 transition-all text-white">
        ${i18next.t("action.invite")}
      </button>
	`;
  }

  public render() {
    this.appContainer.innerHTML = "";

    const container = document.createElement("div");
    container.className = "flex flex-col h-full pt-8 px-12";

    container.innerHTML = `
      <header class="flex-shrink-0 flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <h1 class="text-4xl font-bold text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]">
          ${i18next.t(this.gameTypeString)}
        </h1>
        <div class="flex items-center gap-4">
        ${
          this.gameType === EGameType.PVPREMOTE ? this.createInviteButton() : ""
        }
		<button id="back-to-profile" class="px-4 py-2 text-sm rounded-lg bg-slate-700/50 hover:bg-slate-700 border border-slate-600 hover:border-cyan-400 transition-all text-white">
            ${i18next.t("action.back", "Back to Profile")}
          </button>
        </div>
      </header>
      `;

    this.appContainer.appendChild(container);
    if (this.user) {
      container.appendChild(ft_Play(this.user.id, this.gameType));
    }

    const button =
      container.querySelector<HTMLButtonElement>("#back-to-profile");
    if (button) {
      button.addEventListener("click", () => {
        if (this.user)
          ft_api.game.delete(this.user.id).then(() => {
            switchPage("/profile");
          });
      });
    }

    const buttonInvite =
      container.querySelector<HTMLButtonElement>("#invite-btn");
    if (buttonInvite) {
      buttonInvite.addEventListener("click", () => {
        if (this.user) {
          ft_api.game
            .getGameId(this.user.id)
            .then((response: { gameId: string }) => {
              this.sendInvite(response.gameId);
              ft_Notification.alert("message.inviteSent");
            })
            .catch(() => {
              ft_Notification.alert("error.invite");
              switchPage("/profile");
            });
        }
      });
    }

    this.handleInviteRemote();
  }

  private handleInviteRemote() {
    if (this.user) {
      if (ft_Context.isInviteRemote()) {
        ft_api.game
          .getGameFromId(ft_Context.getInviteRemote() || "no")
          .then((value: { gameId: string }) => {
            if (value.gameId === ft_Context.getInviteRemote()) {
            } else {
              ft_Notification.alert("error.joinGame", "error");
              switchPage("/profile");
            }
          })
          .catch(() => {
            ft_Notification.alert("error.joinGame", "error");
            console.error("=> failed to get game ID");
            switchPage("/profile");
          });
      }
    }
  }
}

function ft_GamePage(appContainer: HTMLDivElement, gameType: EGameType) {
  const page = new GamePage(appContainer, gameType);
  //   page.render();
  return page;
}

export default ft_GamePage;
