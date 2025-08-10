import { Contact } from "./Contact.js";
import { FriendRequest } from "./FriendRequest.js";
import { GameData } from "./GameData.js";
import { I_GameType } from "./I_Game.js";

enum E_UserStatus {
	ONLINE = 0,
	ABSENT = 1,
	DISCONNECTED = 2,
}

class User {
	id: string;
	picture: string;
	username: string;
	email: string;
	password: string;
	contacts: Array<Contact>;
	friendRequests: Array<FriendRequest>;
	gameHistory: I_GameType[];
	status: number;
	lastLogin: string;
	hasDoubleAuth: boolean;
	twoFactorAuthSecret: string;
	twoFactorQRCode: string;

	constructor(
		id: string,
		picture: string,
		username: string,
		email: string,
		password: string,
		contacts: Array<Contact>,
		gameHistory: I_GameType[],
		friendRequests: Array<FriendRequest>,
		status: E_UserStatus,
		last_login: string,
		hasDoubleAuth: boolean,
		twoFactorAuthSecret: string,
		twoFactorQRCode: string,
	) {
		this.id = id;
		this.picture = picture;
		this.username = username;
		this.email = email;
		this.password = password;
		this.contacts = contacts;
		this.gameHistory = gameHistory;
		this.friendRequests = friendRequests;
		this.status = status;
		this.lastLogin = last_login;
		this.hasDoubleAuth = hasDoubleAuth;
		this.twoFactorAuthSecret = twoFactorAuthSecret;
		this.twoFactorQRCode = twoFactorQRCode;
	}

	joinGame() {}

	// connection / disconnection / update Status
	connect() {}
	setAbsent() {
		this.status = E_UserStatus.ABSENT;
	}

	disconnect() {} // update last_login

	toJson() {
		return {
			id: this.id,
			picture: this.picture,
			username: this.username,
			email: this.email,
			password: this.password,
			contacts: this.contacts,
			gameHistory: this.gameHistory,
			friendRequests: this.friendRequests,
			status: this.status,
			lastLogin: this.lastLogin,
			hasDoubleAuth: this.hasDoubleAuth,
		};
	}
}

export { User, E_UserStatus };
