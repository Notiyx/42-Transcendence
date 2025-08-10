import {
  EnumWebSocketType,
  EnumMessageType,
  type WebSocketType,
  type TypeMessage,
  EnumContactRelation,
} from "../../@types/ft_types.d";
import { getWebSocket } from "../../components/ft_websocket";
import ft_Context from "../../components/ft_context";
import i18next from "../../i18n";
import { switchPage } from "../../main";
import ft_Notification from "../../components/ft_notification";
import ft_api from "../../components/ft_axios";

const defaultImage =
  "https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp";

export class LiveChatPanel {
  private static instance: LiveChatPanel | null = null;
  private chatContainer: HTMLElement | null = null;
  private panelElement: HTMLElement | null = null;
  private messages: TypeMessage[] = [];
  private isOpen: boolean = false;
  private floatingButton: HTMLElement | null = null;
  private userPicture: string = defaultImage;
  private currentUserId: string = "";
  private currentUsername: string = "";
  private contacts: { friendName: string; status: EnumContactRelation }[] = [];

  private chatNotif = document.createElement("div");

  private constructor() {
    this.loadUserData();
    this.checkLoginStatus();
    this.initEventListeners();

    this.chatNotif.className =
      "w-4 h-4 rounded-full bg-red-800 bottom-6 right-6 fixed";
    this.chatNotif.style.display = "none";
  }

  private initEventListeners(): void {
    window.addEventListener("chatUpdated", () => {
      ft_api.friend.get(this.currentUserId).then((contacts) => {
        this.contacts = [];
        contacts.forEach((value) => {
          ft_Context.onUserId(
            value.friendId,
            (user) => {
              this.contacts.push({
                friendName: user.username,
                status: value.status,
              });
            },
            () => {},
          );
        });
      });
      this.updateChatDisplay();
    });
  }

  private validateImageUrl(url: string): Promise<string> {
    return new Promise((resolve) => {
      if (!url || url.trim() === "" || !url.includes(".") || url.length < 6) {
        resolve(defaultImage);
        return;
      }

      const img = new Image();
      img.onload = () => resolve(url);
      img.onerror = () => resolve(defaultImage);
      img.src = url;

      setTimeout(() => {
        resolve(defaultImage);
      }, 3000);
    });
  }

  public static getInstance(): LiveChatPanel {
    if (!LiveChatPanel.instance) {
      LiveChatPanel.instance = new LiveChatPanel();
    }
    return LiveChatPanel.instance;
  }

  public static destroyInstance(): void {
    if (LiveChatPanel.instance) {
      LiveChatPanel.instance.destroy();
      LiveChatPanel.instance = null;
    }
  }

  private checkLoginStatus(): void {
    if (ft_Context.isLoggedIn()) {
      this.createFloatingButton();
    } else {
      this.removeFloatingButton();
    }
  }

  private loadUserData(): void {
    ft_Context.onCurrentUser(
      (user) => {
        this.currentUserId = user.id;
        this.currentUsername = user.username;

        this.validateImageUrl(user.picture || "").then((validPicture) => {
          this.userPicture = validPicture;
        });

        this.createFloatingButton();
        user.contacts.forEach((value) => {
          ft_Context.onUserId(
            value.friendId,
            (user) => {
              this.contacts.push({
                friendName: user.username,
                status: value.status,
              });
            },
            () => {},
          );
        });
      },
      () => {
        // this.currentUserId = "";
        this.currentUsername = "Anonymous";
        this.removeFloatingButton();
      },
    );
  }

  private createFloatingButton(): void {
    if (this.floatingButton) return;

    this.floatingButton = document.createElement("div");
    this.floatingButton.className = "fixed bottom-6 right-6 z-50";
    this.floatingButton.innerHTML = `
            <button class="bg-cyan-600 hover:bg-cyan-500 text-white p-3 w-12 h-12 sm:w-16 sm:h-16 flex justify-center items-center rounded-full shadow-lg transition-all duration-300 hover:scale-110">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 sm:w-12 sm:h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-3.582 8-8 8a8.959 8.959 0 01-4.906-1.681L3 21l2.681-5.094A8.959 8.959 0 013 12c0-4.418 3.582-8 8-8s8 3.582 8 8z" />
                </svg>
            </button>
        `;

    this.floatingButton.addEventListener("click", () => this.toggleChat());
    document.body.appendChild(this.floatingButton);

    this.floatingButton.appendChild(this.chatNotif);
  }

  private removeFloatingButton(): void {
    if (this.floatingButton) {
      this.floatingButton.remove();
      this.floatingButton = null;
    }
    this.hideChatPanel();
  }

  private toggleChat(): void {
    this.isOpen = !this.isOpen;

    if (this.isOpen) {
      this.chatNotif.style.display = "none";
      this.showChatPanel();
    } else {
      this.hideChatPanel();
    }
  }

  private showChatPanel(): void {
    const existingPanel = document.getElementById("floating-chat-panel");
    if (existingPanel) existingPanel.remove();

    const chatPanel = document.createElement("div");
    chatPanel.id = "floating-chat-panel";
    chatPanel.style.height = "60svh";
    chatPanel.className =
      "fixed bottom-20 right-6 w-5/6 sm:w-96 bg-slate-900/95 backdrop-blur-lg rounded-xl border border-slate-700 shadow-2xl z-40 flex flex-col transform transition-all duration-300 ease-out scale-0 opacity-0 origin-bottom-right";
    chatPanel.setAttribute("data-livechat", "true");
    (chatPanel as any).liveChatInstance = this;

    chatPanel.innerHTML = `
            <div class="flex items-center justify-between p-4 border-b border-slate-700">
                <h3 class="text-lg font-bold text-white">${i18next.t(
                  "action.chat",
                )}</h3>
                <button id="close-chat" class="text-slate-400 hover:text-white transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
            <div id="chat-messages" class="flex-grow overflow-y-auto p-4 space-y-4">
            </div>
            <div class="p-4 border-t border-slate-700 flex gap-2">
                <input type="text" placeholder="${i18next.t(
                  "message.write",
                )}" class="w-full flex-grow bg-slate-800 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none">
                <button type="button" class="px-4 py-2 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white font-bold">${i18next.t(
                  "action.send",
                )}</button>
            </div>
        `;

    document.body.appendChild(chatPanel);

    this.chatContainer = chatPanel.querySelector("#chat-messages");
    const closeButton = chatPanel.querySelector("#close-chat");
    const sendButton = chatPanel.querySelector('button[type="button"]');
    const input = chatPanel.querySelector('input[type="text"]');

    closeButton?.addEventListener("click", () => this.hideChatPanel());
    sendButton?.addEventListener("click", () => this.sendMessage());
    input?.addEventListener("keydown", (e) => {
      const event = e as KeyboardEvent;
      if (event.key === "Enter") {
        this.sendMessage();
      }
    });

    this.updateChatDisplay();

    setTimeout(() => {
      chatPanel.classList.remove("scale-0", "opacity-0");
      chatPanel.classList.add("scale-100", "opacity-100");
    }, 10);
  }

  private hideChatPanel(): void {
    const chatPanel = document.getElementById("floating-chat-panel");
    if (chatPanel) {
      chatPanel.classList.remove("scale-100", "opacity-100");
      chatPanel.classList.add("scale-0", "opacity-0");

      setTimeout(() => {
        chatPanel.remove();
      }, 300);
    }
    this.isOpen = false;
  }

  public appendMessage(message: TypeMessage): void {
    this.messages.push(message);
    if (!this.isOpen) {
      this.chatNotif.style.display = "block";
    }
    this.updateChatDisplay();
  }

  private updateChatDisplay(): void {
    if (!this.chatContainer) return;
    this.chatContainer.innerHTML = "";
    this.messages.forEach((message) => {
      const messageElement = this.createMessageElement(message);
      this.chatContainer!.appendChild(messageElement);
      // Accept Remote play invitation
      if (messageElement.hasAttribute("data-message-type-game")) {
        messageElement
          .querySelector("button")
          ?.addEventListener("click", () => {
            const gameId = messageElement.getAttribute(
              "data-message-type-game",
            ) as string;
            if (
              ft_Context.isInviteRemote() &&
              ft_Context.getInviteRemote() == gameId
            )
              return ft_Notification.alert("error.sameGame", "error");
            ft_Context.accepteInviteRemote(gameId);
            setTimeout(() => {
              switchPage("/pvp/remote");
            }, 500);
          });
      }
    });
    this.chatContainer.scrollTop = this.chatContainer.scrollHeight;
  }

  //   private createValidatedImg(
  //     src: string | undefined,
  //     className: string
  //   ): string {
  //     // const defaultImg = "https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp";
  //     // return `<img src="${src || defaultImg}"
  //     //          onerror="this.src='${defaultImg}'"
  //     //          class="${className}" />`;
  //     return "";
  //   }

  private createInvitation(
    isCurrentUser: boolean,
    isAuthorBlocked: boolean,
  ): string {
    if (isAuthorBlocked) {
      return `<p class="text-slate-200 text-sm break-all">${i18next.t(
        "message.contentBlocked",
      )}</p>`;
    }

    if (isCurrentUser) {
      return `<div>${i18next.t("message.inviteSent")}</div>`;
    }
    return `<div>${i18next.t("message.inviteReceived")}</div>
	  <button id="manage-friends-btn" class="px-3 py-1 text-sm rounded-md bg-cyan-600/80 hover:bg-cyan-600 text-white transition-colors">
        ${i18next.t("action.accept")}
      </button>`;
  }

  private createMessageElement(message: TypeMessage): HTMLElement {
    const messageDiv = document.createElement("div");
    const isCurrentUser = message.authorId === this.currentUsername;
    const messageDate = new Date(message.date);
    const timeString = messageDate.toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const contact = this.contacts.find((value) => {
      if (value.friendName === message.authorId) {
        return value;
      }
    });

    let isAuthorBlocked: boolean = false;
    if (contact && contact.status === EnumContactRelation.BLOCKED) {
      isAuthorBlocked = true;
    }

    messageDiv.className = `flex items-start gap-3 mb-4 ${
      isCurrentUser ? "flex-row-reverse" : ""
    }`;

    if (message.type == EnumMessageType.PLAY) {
      messageDiv.setAttribute("data-message-type-game", message.content);
      messageDiv.innerHTML = `
	    <div class="w-full ${isCurrentUser ? "text-right" : ""}">
		  <p class="font-bold ${isCurrentUser ? "text-fuchsia-300" : "text-cyan-300"}">
		    ${isCurrentUser ? i18next.t("message.you") : message.authorId}
			<span class="text-xs text-slate-500 font-normal ml-2">${timeString}</span>
		  </p>
		  <div class="text-slate-200">
		    ${this.createInvitation(isCurrentUser, isAuthorBlocked)}
		  </div>
		</div>
	  `;
    } else {
      messageDiv.innerHTML = `
            <div class="${isCurrentUser ? "text-right" : ""}">
                <p class="font-bold ${
                  isCurrentUser ? "text-fuchsia-300" : "text-cyan-300"
                }">
                    ${
                      isCurrentUser
                        ? i18next.t("message.you")
                        : message.authorId
                    }
                    <span class="text-xs text-slate-500 font-normal ml-2">${timeString}</span>
                </p>
                <p class="text-slate-200 text-sm break-all">${
                  isAuthorBlocked
                    ? i18next.t("message.contentBlocked")
                    : ft_Context.escapeHTML(message.content)
                }</p>
            </div>
        `;
    }

    return messageDiv;
  }

  private sendMessage(): void {
    const chatPanel = document.getElementById("floating-chat-panel");
    if (!chatPanel) return;

    const chatInput =
      chatPanel.querySelector<HTMLInputElement>('input[type="text"]');

    const ws = getWebSocket();

    if (chatInput && chatInput.value.trim() !== "" && ws) {
      const message: TypeMessage = {
        id: Date.now().toString(),
        picture: this.userPicture,
        authorId: this.currentUsername,
        recipientId: "",
        content: chatInput.value,
        date: new Date().toISOString(),
        type: EnumMessageType.TEXT,
      };

      const websocketMessage: WebSocketType = {
        websockettype: EnumWebSocketType.CHAT,
        content: message,
      };

      ws.send(JSON.stringify(websocketMessage));
      chatInput.value = "";
    }
  }

  public render(): HTMLElement {
    if (this.panelElement) {
      this.updateChatDisplay();
      return this.panelElement;
    }

    this.panelElement = document.createElement("div");
    this.panelElement.className = "flex flex-col h-full";
    this.panelElement.setAttribute("data-livechat", "true");
    (this.panelElement as any).liveChatInstance = this;
    this.panelElement.innerHTML = `
            <h3 class="text-xl font-bold text-white flex-shrink-0 mb-4">${i18next.t(
              "action.chat",
            )}</h3>
            <div id="chat-messages" class="flex-grow overflow-y-auto pr-2 space-y-4 min-h-0">
            </div>
            <div class="mt-4 flex-shrink-0 flex gap-2">
                <input type="text" placeholder="${i18next.t(
                  "chat.privatePlaceholder",
                )}" class="flex-grow w-full bg-slate-900/50 border border-slate-700 rounded-md px-3 py-2 text-white placeholder-slate-500">
                <button type="button" class="px-4 py-2 rounded-md bg-cyan-600 hover:bg-cyan-500 text-white font-bold">${i18next.t(
                  "action.send",
                )}</button>
            </div>
        `;

    this.chatContainer = this.panelElement.querySelector("#chat-messages");
    const button = this.panelElement.querySelector("button");
    const input = this.panelElement.querySelector('input[type="text"]');

    button?.addEventListener("click", () => this.sendMessage());
    input?.addEventListener("keydown", (e) => {
      const event = e as KeyboardEvent;
      if (event.key === "Enter") {
        this.sendMessage();
      }
    });

    this.updateChatDisplay();
    return this.panelElement;
  }

  public destroy(): void {
    if (this.floatingButton) {
      this.floatingButton.remove();
    }
    this.hideChatPanel();
  }
}
