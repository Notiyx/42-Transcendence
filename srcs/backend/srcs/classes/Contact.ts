import { Message } from "./Message.js";
import { E_UserStatus } from "./User.js";

enum E_ContactStatus {
	FRIEND = "friend",
	BLOCKED = "blocked",
}

class Contact {
	id: string;
	friendId: string;
	status: E_ContactStatus;
	connected: E_UserStatus;
	chatList: Array<Message>;

	constructor(id: string, friendId: string, status: E_ContactStatus, connected: E_UserStatus, chatList: Array<Message>) {
		this.id = id;
		this.status = status;
		this.connected = connected;
		this.chatList = chatList;
		this.friendId = friendId;
	}

	changeStatus(status: E_ContactStatus) {
		this.status = status;
	}

	toJson() {
		return {
			id: this.id,
			friendId: this.friendId,
			status: this.status,
			chatList: this.chatList
		}
	}
}

export { Contact, E_ContactStatus }
