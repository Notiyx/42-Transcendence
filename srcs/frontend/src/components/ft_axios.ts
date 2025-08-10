import axios, { AxiosError, type AxiosResponse } from "axios";
import {
	type TypeFriendRequest,
	type TypeContact,
	type TypeUser,
	EnumFriendRequestStatus,
	EnumContactRelation,
	type TypeMessage,
	type UserCreation,
	type TypeLoginResponse,
	type TypeGame,
} from "../@types/ft_types.d";
import type { GameSettings, GameSettingsData } from "../game/GameSettings";
import type { GraphicsSettings } from "../game/GraphicsSettings";
import ft_Context from "./ft_context";

const base_url = import.meta.env.BASE_URL || "localhost";

axios.defaults.baseURL = "https://" + base_url + ":8000/api";

axios.interceptors.response.use(
	(res) => res,
	(error: AxiosError) => {
		switch (error.response!.status) {
			case 400:
				console.error("bad request");
				break;
			case 401:
				console.error("unauthorized");
				break;
			case 404:
				console.error("not found");
				break;
			case 500:
				console.error("internal server error");
				break;
		}
		return Promise.reject(error);
	},
);

const responseBody = <T>(response: AxiosResponse<T>) => response.data;

const request = {
	get: <T>(url: string) =>
		axios
			.get<T>(url, {
				headers: {
					Authorization: "Bearer " + (ft_Context.getToken() ?? ""),
				},
			})
			.then(responseBody),
	post: <T>(url: string, body: {}) =>
		axios
			.post<T>(url, body, {
				headers: {
					Authorization: "Bearer " + (ft_Context.getToken() ?? ""),
				},
			})
			.then(responseBody),
};

const user = {
	/**
	 * Gets an user by ID
	 * @param id ID of the user
	 * @returns TypeUser
	 */
	get: (id: string) => request.get<TypeUser>(`/getUser/${id}`),

	/**
	 * Gets an user by username
	 * @param username Username
	 * @returns TypeUser
	 */
	getByUsername: (username: string) =>
		request.get<TypeUser>(`/getUserByUsername/${username}`),

	/**
	 * Creates a new user
	 * @param user UserCreation
	 * @returns TypeUser
	 */
	create: (user: UserCreation) =>
		request.post<TypeUser>("/createUser/", user),

	/**
	 * Logs an user in, with/without token
	 * @param data
	 * @returns
	 */
	login: (data: { login: string; password: string; token?: string }) =>
		request.post<TypeLoginResponse>("/loginUser", data),

	loginWithGoogle: (data: { email: string }) =>
		request.post<TypeLoginResponse>("/loginWithGoogle", data),

	createWithGoogle: (data: {
		email: string;
		username: string;
		name: string;
		picture: string;
	}) => request.post<TypeLoginResponse>("/createWithGoogle", data),

	/**
	 * Deletes an user
	 * @param id ID of the user
	 * @returns Nothing
	 */
	delete: (id: string) => request.post<void>(`/deleteUser/${id}`, {}),

	/**
	 * Updates an user's information
	 * @param data User
	 * @returns
	 */
	update: (data: UserCreation) =>
		request.post<TypeUser>("/updateUser/", data),

	verify2fa: (data: { login: string; code: string }) =>
		request.post<TypeLoginResponse>("/2faVerify", data),

	enable2fa: (data: { login: string }) =>
		request.post<any>("/2faEnable", data),
	disable2fa: (data: { login: string }) =>
		request.post<any>("/2faDisable", data),
	updateDoubleAuth: (data: { username: string; hasDoubleAuth: boolean }) =>
		request.post<TypeUser>("/updateDoubleAuth/", data),
	/**
	 * Updates user's password
	 * @param data
	 * @returns
	 */
	password: (data: {
		userId: string;
		old_password: string;
		new_password: string;
	}) => request.post<void>("/updatePassword/", data),

	updateStatus: (userId: string, status: string) =>
		request.post<void>(`/updateStatus/`, {userId: userId, status: status})
};

const friend = {
	/**
	 * Gets the list of contact of an user
	 * @param id ID of the user
	 * @returns
	 */
	get: (id: string) => request.get<TypeContact[]>(`/getContacts/${id}`),

	/**
	 * Adds a contact
	 * @param data TypeContact
	 * @returns TypeContact
	 */
	add: (data: {
		userId: string;
		friendId: string;
		status: EnumContactRelation;
		chatList: TypeMessage[];
	}) => request.post<TypeContact>("/addContact/", data),

	/**
	 * Updates a friend
	 * @param data TypeContact
	 * @return TypeContact
	 */
	update: (data: {
		userId: string;
		friendId: string;
		status: EnumContactRelation;
		chatList: TypeMessage[];
	}) => request.post<TypeContact>("/updateContact/", data),

	updateChatList: (data: {
		userId: string;
		friendId: string;
		chatList: TypeMessage[];
	}) => request.post<TypeContact>("/updateContactChatList/", data),
	/**
	 * Deletes a friend
	 * @param userId User ID
	 * @param friendId Friend ID
	 * @returns No body
	 */
	delete: (userId: string, friendId: string) =>
		request.post<void>(`/deleteContact/${userId}/${friendId}`, {}),

};

const friendRequest = {
	get: (userId: string) =>
		request.get<TypeFriendRequest[]>(`/getFriendRequests/${userId}`),

	send: (fromId: string, toId: string) =>
		request.post<void>(`/addFriendRequest/${fromId}/${toId}`, {}),

	getByStatus: (userId: string, status: EnumFriendRequestStatus) =>
		request.get<TypeFriendRequest[]>(
			`/getFriendRequestsByStatus/${userId}/${status}`,
		),
	delete: (fromId: string, toId: string) =>
		request.post<void>(`/deleteFriendRequest/${fromId}/${toId}`, {}),
};

const game = {
	createLocal: (data: { player1Id: string }) =>
		request.post<string>(`/createLocalGame/`, data),
	createTournamentGame: (data: { player1Id: string }) =>
		request.post<string>(`/createTournamentGame/`, data),
	createMultiplayer: (data: { playerId: string }) =>
		request.post<{ gameId: string; userNum: number }>(
			`/createMultiplayerGame/`,
			data,
		),
	delete: (userId: string) =>
		request.post<void>(`/deleteGame/`, { userId: userId }),
	start: (gameId: string, userId: string) =>
		request.post<void>(`/startGame/`, { gameId: gameId, userId: userId }),
	changeKeysState: (data: {
		gameId: string;
		userId: string;
		player: number;
		upKeyState: boolean;
		downKeyState: boolean;
	}) => request.post<void>(`/changeKeysState/`, data),

	getSettings: (gameId: string) =>
		request.post<GameSettings>(`/getSettings/`, { gameId }),

	getDefaultSettings: () => request.get<GameSettings>(`/getDefaultSettings/`),

	getDefaultGraphicsSettings: () =>
		request.get<GraphicsSettings>(`/getDefaultGraphicsSettings/`),

	isReady: (gameId: string) =>
		request.post<void>(`/isReady/`, { gameId: gameId }),

	updateSettings: (
		gameId: string,
		userId: string,
		settings: GameSettingsData,
		reload: boolean,
	) =>
		request.post<void>(`/` + gameId + `/updateSettings/`, {
			userId,
			settings,
			reload,
		}),
	getGameHistory: (userId: string) =>
		request.get<TypeGame[]>(`/getGameHistory/${userId}`),

	getGameId: (userId: string) =>
		request.get<{ gameId: string }>(`/getInvitationId/${userId}`),
	getGameFromId: (gameId: string) =>
		request.get<{ gameId: string }>(`/getInvitationByGameId/${gameId}`),
};

const ft_api = {
	user,
	friend,
	friendRequest,
	game,
};

export default ft_api;
