export interface UserCreation {
	userId: string;
	picture: string;
	username: string;
	email: string;
	password: string;
	status: EnumUserStatus;
	lastLogin: string;
	hasDoubleAuth: boolean;
}

export enum EnumFriendRequestStatus {
	ONGOING = "ongoing",
	INCOMING = "incoming",
	ACCEPTED = "accepted",
	DECLINED = "declined",
}

export enum EnumUserStatus {
	ONLINE = 0,
	ABSENT = 1,
	DISCONNECTED = 2,
}

export enum EnumContactRelation {
	FRIEND = "friend",
	BLOCKED = "blocked",
}

export enum EnumMessageType {
	TEXT = "text",
	PROFILE = "profile",
	MP = "mp",
	PLAY = "play",
	TOURNAMENT = "tournament",
}


export type TypeLoginResponse = {
	message: string;
	login: string;
	token: string;
	qrCode: boolean;
};

export type TypeUser = {
	id: string;
	picture: string;
	username: string;
	email: string;
	password: string;
	contacts: TypeContact[];
	friendRequests: TypeFriendRequest[];
	gameHistory: TypeGame[];
	status: EnumUserStatus;
	lastLogin: string;
	hasDoubleAuth: boolean;
	twoFactorAuthSecret: string;
	twoFactorQRCode: string;
};

export type TypeGame = {
	id: number;
	player1Id: string;
	player2Id: string;
	player1Name: string;
	player2Name: string;
	score1: number;
	score2: number;
	winnerId: string;
	date: string;
};

export type TypeFriendRequest = {
	fromId: string;
	toId: string;
	status: EnumFriendRequestStatus;
};

export type TypeContact = {
	id: string;
	friendId: string;
	status: EnumContactRelation;
	chatList: TypeMessage[];
	connected: EnumUserStatus;
};

export type TypeMessage = {
	id: string;
	picture?: string;
	authorId: string;
	recipientId: string;
	content: string;
	date: string;
	type: EnumMessageType;
};

export type TypeGameConnect = {
	player1Id: string;
	gameType: EGameType;
};

export enum EnumWebSocketType {
	CHAT = "chat",
	GAME = "game",
	SETTINGS = "settings",
	DISCONNECTION = "disconnection",
	CONNECTION = "connection"
}

export type WebSocketType = {
	websockettype: EnumWebSocketType;
	content:
	| TypeMessage
	| TypeGameConnect
	| GameDTOData
	| { settings: GameSettingsData; reload: boolean };
};

export type TypeStats = {
	win: number;
	loss: number;
	rate: number;
	total: number;
	score: number;
}
