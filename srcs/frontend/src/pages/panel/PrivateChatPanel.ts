import i18next from "../../i18n";
import ft_Context from "../../components/ft_context";
import ft_api from "../../components/ft_axios";
import { getWebSocket } from "../../components/ft_websocket";
import {
	EnumWebSocketType,
	EnumMessageType,
	type WebSocketType,
	type TypeMessage,
	type TypeContact,
} from "../../@types/ft_types.d";
import { v4 as uuidv4 } from "uuid";

class PrivateChatPanel {
	private friendName: string;
	public friendId: string;
	private contact: TypeContact | null = null;
	private panel: HTMLElement | null = null;
	private onClose: () => void;
	private currentUserId: string = "";
	//   private currentUsername: string = "";

	constructor(
		friendName: string,
		friendId: string,
		contact: TypeContact | null,
		onClose: () => void
	) {
		this.friendName = friendName;
		this.friendId = friendId;
		this.contact = contact;
		this.onClose = onClose;

		ft_Context.onCurrentUser(
			(user) => {
				this.currentUserId = user.id;
				// this.currentUsername = user.username;
			},
			() => {
				console.error("Failed to get current user for private chat");
			}
		);

		this.initEventListeners()
	}

	private initEventListeners(): void {
		window.addEventListener("chatUpdated", () => {
			this.close();
		});
	}

	private sendMessage(msg: string): void {
		const ws = getWebSocket();
		if (!msg.trim() || !ws) return;

		const messageContent: TypeMessage = {
			id: uuidv4(),
			authorId: this.currentUserId,
			recipientId: this.friendId,
			content: msg.trim(),
			date: new Date().toISOString(),
			type: EnumMessageType.MP,
		};

		if (!this.contact) {
			this.contact = {
				id: this.currentUserId,
				friendId: this.friendId,
				status: undefined as any,
				chatList: [],
			};
		}

		this.contact.chatList.push(messageContent);
		this.updateChatDisplay();
		this.saveChatToBackend();

		const wsMessage: WebSocketType = {
			websockettype: EnumWebSocketType.CHAT,
			content: messageContent,
		};

		ws.send(JSON.stringify(wsMessage));
	}

	private updateChatDisplay(): void {
		const messagesContainer = this.panel?.querySelector(".messages-container");
		if (!messagesContainer || !this.contact) return;

		const messagesHTML = this.contact.chatList
			.filter((msg) => msg.type === EnumMessageType.MP)
			.map((message) => {
				const isOwnMessage = message.authorId !== this.friendId;
				const time = new Date(message.date).toLocaleTimeString([], {
					hour: "2-digit",
					minute: "2-digit",
				});

				return `
                    <div class="flex ${isOwnMessage ? "justify-end" : "justify-start"
					} mb-2 break-all">
                        <div class="max-w-xs px-3 py-2 rounded-lg ${isOwnMessage
						? "bg-cyan-600 text-white"
						: "bg-slate-700 text-slate-200"
					}">
                            <div class="text-sm">${ft_Context.escapeHTML(
						message.content
					)}</div>
                            <div class="text-xs opacity-70 mt-1">${time}</div>
                        </div>
                    </div>
                `;
			})
			.join("");

		messagesContainer.innerHTML =
			messagesHTML ||
			`<div class="text-slate-400 text-center py-4">${i18next.t(
				"chat.noMessages",
				"No messages yet"
			)}</div>`;
		messagesContainer.scrollTop = messagesContainer.scrollHeight;
	}

	private saveChatToBackend(): void {
		if (!this.contact) return;

		ft_api.friend
			.updateChatList({
				userId: this.currentUserId,
				friendId: this.friendId,
				chatList: this.contact.chatList,
			})
			.catch((error) => {
				console.error("Failed to save chat to backend:", error);
			});
	}

	private handleSendMessage(): void {
		const input = this.panel?.querySelector(
			'input[type="text"]'
		) as HTMLInputElement;
		if (!input || !input.value.trim()) return;

		this.sendMessage(input.value);
		input.value = "";
	}

	public appendMessage(message: TypeMessage): void {
		if (!this.contact) {
			this.contact = {
				id: this.currentUserId,
				friendId: this.friendId,
				status: undefined as any,
				chatList: [],
			};
		}

		if (
			message.authorId === this.friendId &&
			message.recipientId === this.currentUserId
		) {
			const messageExists = this.contact.chatList.some(
				(existingMsg) =>
					existingMsg.id === message.id ||
					(existingMsg.content === message.content &&
						existingMsg.authorId === message.authorId &&
						Math.abs(
							new Date(existingMsg.date).getTime() -
							new Date(message.date).getTime()
						) < 1000)
			);

			if (!messageExists) {
				this.contact.chatList.push(message);
				this.updateChatDisplay();
				this.saveChatToBackend();
			}

			const notif = document.querySelector<HTMLDivElement>(
				`[data-dm-id="${message.authorId}"]`
			);

			if (notif) {
				notif.style.display = "none";
			}
		}
	}

	public render(): HTMLElement {
		this.panel = document.createElement("div");
		this.panel.className =
			"fixed bottom-4 right-4 w-[calc(100vw-2rem)] sm:w-80 h-[60vh] sm:h-96 bg-slate-900/95 backdrop-blur-lg rounded-xl border border-slate-700 shadow-2xl flex flex-col z-50 transform transition-all duration-300 ease-out";

		this.panel.innerHTML = `
            <header class="flex items-center justify-between p-3 bg-gradient-to-r from-slate-900 to-slate-800 rounded-t-xl border-b border-slate-700 flex-shrink-0">
                <h4 class="font-bold text-white">${this.friendName}</h4>
                <button class="close-pm-btn p-1 rounded-full text-slate-400 hover:text-white hover:bg-slate-700 transition-colors">
                    <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            </header>
            <div class="messages-container flex-grow p-3 space-y-2 overflow-y-auto min-h-0">
            </div>
            <div class="p-3 border-t border-slate-700 flex-shrink-0">
                <div class="flex gap-2">
                    <input type="text" placeholder="${i18next.t(
			"chat.privatePlaceholder",
			"Type a message..."
		)}" class="flex-1 bg-slate-800/50 border border-slate-600 rounded-lg px-3 py-2 text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 transition-colors">
                    <button class="send-btn bg-cyan-600 hover:bg-cyan-700 px-4 py-2 rounded-lg text-white transition-colors">
                        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                    </button>
                </div>
            </div>
        `;

		// Event listeners
		const closeButton = this.panel.querySelector(".close-pm-btn");
		const sendButton = this.panel.querySelector(".send-btn");
		const input = this.panel.querySelector('input[type="text"]');

		closeButton?.addEventListener("click", () => this.close());
		sendButton?.addEventListener("click", () => this.handleSendMessage());
		input?.addEventListener("keydown", (e) => {
			const event = e as KeyboardEvent;
			if (event.key === "Enter") {
				this.handleSendMessage();
			}
		});

		this.updateChatDisplay();
		return this.panel;
	}

	private close(): void {
		if (this.panel) {
			this.panel.style.transform = "scale(0.95) translateY(10px)";
			this.panel.style.opacity = "0";
			setTimeout(() => {
				this.onClose();
			}, 300);
		}
	}
}

export { PrivateChatPanel };
