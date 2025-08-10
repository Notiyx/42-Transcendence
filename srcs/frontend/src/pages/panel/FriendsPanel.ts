import i18next from "../../i18n";
import ft_Context from "../../components/ft_context";
import { getWebSocket } from "../../components/ft_websocket.js";
import { switchPage } from "../../main";
import {
  EnumContactRelation,
  EnumWebSocketType,
  EnumMessageType,
  type TypeContact,
  type TypeUser,
  type TypeMessage,
  type WebSocketType,
  EnumUserStatus,
} from "../../@types/ft_types.d";
import { PrivateChatPanel } from "./PrivateChatPanel";
import { FriendProfileModal } from "../../components/modals/FriendProfileModal";
import ft_api from "../../components/ft_axios";
import ft_Notification from "../../components/ft_notification";
import { OtherUserProfileModal } from "../../components/modals/OtherUserProfileModal";

function calculateContextMenuPosition(clickEvent: MouseEvent): {
	x: number;
	y: number;
} {
	const size = { w: 250, h: 250 };
	const x =
		clickEvent.clientX + size.w > window.innerWidth
			? window.innerWidth - size.w
			: clickEvent.clientX;
	const y =
		clickEvent.clientY + size.h > window.innerHeight
			? window.innerHeight - size.h
			: clickEvent.clientY;

	return { x, y };
}

function createFriendContextMenu(
	friendName: string,
	friendId: string,
	onAction: (action: string, friend: string) => void,
	onOpenChat: (friendId: string, friendName: string) => void,
	clickEvent: MouseEvent
) {
	const menu = document.createElement("div");
	menu.className =
		"fixed z-10 w-56 bg-slate-900 border border-slate-700 rounded-md text-base text-slate-300 context-menu context-menu-enter";
	//   menu.style.top = `${clickEvent.clientY + 5}px`;
	//   menu.style.left = `${clickEvent.clientX}px`;

	menu.style.top = `${calculateContextMenuPosition(clickEvent).y}px`;
	menu.style.left = `${calculateContextMenuPosition(clickEvent).x}px`;

	menu.innerHTML = `
        <span class="border-span"></span><span class="border-span"></span><span class="border-span"></span><span class="border-span"></span>
        <div class="p-2">
		    <button class="w-full text-left p-3 flex items-center gap-3 hover:bg-slate-700/50 rounded-md" data-action="profile"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg><span>${i18next.t(
		"action.viewProfile",
		"View Profile"
	)}</span></button>
            <button class="w-full text-left p-3 flex items-center gap-3 hover:bg-slate-700/50 rounded-md" data-action="pm"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg><span>${i18next.t(
		"action.chat",
		"Message"
	)}</span></button>
<!--
            <button class="w-full text-left p-3 flex items-center gap-3 hover:bg-slate-700/50 rounded-md" data-action="block"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg><span>${i18next.t(
		"action.block",
		"Block"
	)}</span></button>
            <div class="border-t border-slate-700/50 my-1"></div>
            <button class="w-full text-left p-3 flex items-center gap-3 text-red-400 hover:bg-red-500/20 rounded-md" data-action="remove"><svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg><span>${i18next.t(
		"friends.remove",
		"Remove Friend"
	)}</span></button>
-->
        </div>
    `;

	document.body.appendChild(menu);
	requestAnimationFrame(() => menu.classList.remove("context-menu-enter"));

	const closeMenu = () => {
		menu.classList.add("context-menu-closing");
		menu.addEventListener("transitionend", () => menu.remove(), { once: true });
		window.removeEventListener("click", closeMenu);
	};

	setTimeout(() => window.addEventListener("click", closeMenu), 0);

	menu.addEventListener("click", (e) => {
		const action = (e.target as HTMLElement).closest("button")?.dataset.action;
		if (action === "pm") {
			onOpenChat(friendId, friendName);
			closeMenu();
		} else if (action === "profile") {
			const friendProfileModal = new FriendProfileModal();
			friendProfileModal.show(friendId);
			closeMenu();
		} else if (action) {
			onAction(action, friendName);
			closeMenu();
		}
	});
}

class FriendsPanel {
	private onAction: (action: string, friend: string) => void;
	private contacts: TypeContact[] = [];
	private currentUser: TypeUser | null = null;
	private openChats: Map<string, PrivateChatPanel> = new Map();

	constructor(onAction: (action: string, friend: string) => void) {
		this.onAction = onAction;
		this.loadUserData();
		this.initWebSocketListener();
		this.initEventListeners();

	setInterval(() => {
		if (!ft_Context.isLoggedIn()) {
			return;
		}
		// console.log("Auto-refreshing contacts");
		this.refreshContactData().then(() => {
			this.renderContactsList();
		});
	}, 30000); 

	}


	private initEventListeners(): void {
		window.addEventListener("friendListUpdated", () => {
			this.refreshContacts();
		});
	}

	private initWebSocketListener(): void {
		const ws = getWebSocket()
		if (ws) {
			const originalOnMessage = ws.onmessage;

			ws.onmessage = (event: MessageEvent) => {
				if (originalOnMessage && ws) {
					originalOnMessage.call(ws, event);
				}

				try {
					const data: WebSocketType = JSON.parse(event.data);
					if (data.websockettype === EnumWebSocketType.CHAT) {
						const message = data.content as TypeMessage;
						if (message.type === EnumMessageType.MP) {
							this.handleIncomingPrivateMessage(message);
						}
					}
				} catch (error) {
					console.error("Error parsing WebSocket message:", error);
				}
			};
		}
	}

	private handleIncomingPrivateMessage(message: TypeMessage): void {
		const senderId = message.authorId;
		const recipientId = message.recipientId;

		const chatId = senderId === this.currentUser?.id ? recipientId : senderId;
		const openChat = this.openChats.get(chatId);

		if (openChat) {
			openChat.appendMessage(message);
		}
	}

	private loadUserData(): void {
		ft_Context.onUser(
			(user: TypeUser) => {
				this.currentUser = user;
				this.loadContacts();
			},
			() => {
				console.error("Failed to load current user");
				switchPage("/");
			}
		);
	}

	private loadContacts(): void {
		if (!this.currentUser) return;

		this.contacts = [];

		ft_Context.onEachContact(
			this.currentUser.id,
			(contact: TypeContact) => {
				if (contact.status === EnumContactRelation.FRIEND) {
					this.contacts.push(contact);
				}
			},
			() => {
				console.error("Failed to load contacts");
			}
		);

		setTimeout(() => {
			this.renderContactsList();
		}, 500);
	}

	private async openPrivateChat(
		friendId: string,
		friendName: string
	): Promise<void> {
		if (this.openChats.has(friendId)) {
			return;
		}

		const notifDM = document.querySelector<HTMLDivElement>(
			`[data-dm-id="${friendId}"]`
		);
		if (notifDM) {
			notifDM.style.display = "none";
		}

		// Refresh contact data before opening chat
		await this.refreshContactData();

		const contact = this.contacts.find((c) => c.friendId === friendId);

		const chatPanel = new PrivateChatPanel(
			friendName,
			friendId,
			contact || null,
			() => {
				this.openChats.delete(friendId);
				const panel = document.querySelector(`[data-chat-id="${friendId}"]`);
				panel?.remove();
			}
		);

		const chatElement = chatPanel.render();
		chatElement.setAttribute("data-chat-id", friendId);
		(chatElement as any).privateChatInstance = chatPanel;
		document.body.appendChild(chatElement);

		this.openChats.set(friendId, chatPanel);
	}

	public refreshContacts(): void {
		this.contacts = [];
		this.loadUserData();
	}

	private async refreshContactData(): Promise<void> {
		ft_Context.clearContactsCache();

		return new Promise((resolve) => {
			if (!this.currentUser) {
				resolve();
				return;
			}

			this.contacts = [];
			ft_Context.onEachContact(
				this.currentUser.id,
				(contact: TypeContact) => {
					if (contact.status === EnumContactRelation.FRIEND) {
						this.contacts.push(contact);
					}
				},
				() => {
					console.error("Failed to refresh contact data");
					resolve();
				}
			);
			setTimeout(() => resolve(), 100);
		});
	}

  private renderOnlineStatus(connected: EnumUserStatus) {
	switch (connected) {
		case EnumUserStatus.ONLINE:
			return i18next.t('profile.online');
		case EnumUserStatus.ABSENT:
			return i18next.t('profile.absent');
		case EnumUserStatus.DISCONNECTED:
			return i18next.t('profile.disconnected');
		default:
			return `---`;
	}
  }

  private renderContactsList(): void {
    const friendsList = document.getElementById("friends-list");
    if (!friendsList) return;
    const friendsPromises = this.contacts.map((contact) => {
      return new Promise<string>((resolve) => {
        ft_Context.onUserId(
          contact.friendId,
          (friend) => {
            const friendHTML = `
              <div class="flex items-center justify-between p-2 rounded-md hover:bg-slate-700/50 cursor-pointer" data-friend-name="${friend.username}" data-friend-id="${friend.id}">
			    <div class="relative w-12 h-12">
				  <img src="${friend.picture}" class="absolute object-cover w-12 h-12 rounded-full"></img>
				  <div class="absolute bottom-0 rounded-full bg-slate-700/50" style="display:none" data-dm-id="${friend.id}">
				    <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#e3e3e3"><path d="M160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v480q0 33-23.5 56.5T800-160H160Zm320-280L160-640v400h640v-400L480-440Zm0-80 320-200H160l320 200ZM160-640v-80 480-400Z"/></svg>
                  </div>
		        </div>
				<div>${this.renderOnlineStatus(contact.connected)}</div>
                <span class="pointer-events-none">${friend.username}</span>
              </div>
            `;
						resolve(friendHTML);
					},
					() => {
						resolve("");
					}
				);
			});
		});

		Promise.all(friendsPromises).then((friendsHTML) => {
			const validFriends = friendsHTML.filter((html) => html !== "");
			friendsList.innerHTML =
				validFriends.join("") ||
				`<div class="text-slate-400 text-center py-8">${i18next.t(
					"friends.noFriends",
					"No friends online"
				)}</div>`;
		});
	}

	public render(): HTMLElement {
		const panel = document.createElement("div");
		panel.className = "flex flex-col h-full";

		panel.innerHTML = `
            <div class="flex items-center justify-between mb-4 flex-shrink-0">
                <h3 class="text-xl font-bold text-white">${i18next.t(
			"profile.friends",
			"Friends"
		)}</h3>
                <button id="manage-friends-btn" class="px-3 py-1 text-sm rounded-md bg-cyan-600/80 hover:bg-cyan-600 text-white transition-colors">
                    ${i18next.t("action.edit", "Manage")}
                </button>
            </div>
		<input id="id-search" name="username"  
		  class="w-full bg-slate-900/50 border border-slate-700 px-3 py-2 text-slate-300 placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-0 sm:text-sm rounded-md"
		  placeholder="${i18next.t("placeholder.username")}">
        <button id="search-btn" class="mt-2 p-3 rounded-lg text-white font-bold bg-slate-800 border-2 border-fuchsia-500/50 hover:border-fuchsia-400 transition-all duration-300">
          <span class="text-cyan-400">${i18next.t("action.search")}</span>
        </button>
            <div id="friends-list" class="space-y-2 overflow-y-auto pr-2 flex-grow min-h-0">
			      <div class="grid grid-cols-3 gap-2 sm:gap-4 text-center text-sm flex-shrink-0">
                <div class="text-slate-400 text-center py-8">${i18next.t(
			"friends.loading",
			"Loading friends..."
		)}</div>
            </div>
        `;
		panel.querySelector("#friends-list")?.addEventListener("click", (e) => {
			document.body
				.querySelectorAll(".context-menu")
				.forEach((menu) => menu.remove());
			const friendElement = (e.target as HTMLElement).closest(
				"[data-friend-name]"
			);

			if (friendElement) {
				e.stopPropagation();
				const friendName = friendElement.getAttribute("data-friend-name")!;
				const friendId = friendElement.getAttribute("data-friend-id")!;
				createFriendContextMenu(
					friendName,
					friendId,
					this.onAction,
					this.openPrivateChat.bind(this),
					e as MouseEvent
				);
			}
		});

		panel.querySelector('#id-friend-refresh')?.addEventListener('click', ()=>{
			// console.log('refresh');
			this.refreshContactData();
			this.renderContactsList();
		})

		panel
			.querySelector("#manage-friends-btn")
			?.addEventListener("click", () => {
				switchPage("/friends");
			});

		panel.querySelector("#search-btn")?.addEventListener("click", () => {
			// console.log("search user profile");
			const name = panel.querySelector<HTMLInputElement>("#id-search");
			if (name) {
				ft_api.user
					.getByUsername(name.value)
					.then((user) => {
						const otherUser = new OtherUserProfileModal
						otherUser.show(user)
						// localStorage.setItem("userSearch", user.username);
						// switchPage("/profileUser");
					})
					.catch(() => {
						// console.log("=> user not found");
						ft_Notification.alert("error.userNotfound", "error");
					});
			}
		});

		return panel;
	}
}

export { FriendsPanel };
