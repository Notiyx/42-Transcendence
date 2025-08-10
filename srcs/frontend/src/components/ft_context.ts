import {
  EnumContactRelation,
  EnumUserStatus,
  type TypeContact,
  type TypeLoginResponse,
  type TypeStats,
  type TypeUser,
  type UserCreation,
} from "../@types/ft_types.d";
import { v4 as uuidv4 } from "uuid";
import ft_api from "./ft_axios";
import { LiveChatPanel } from "../pages/panel/LiveChatPanel";
import { getWebSocket, setupWebsocket } from "./ft_websocket";

declare type successHandler<T> = (response: T) => void;
declare type failureHandler = () => void;

class ft_Context {
  // Cache system for user data
  private static currentUserCache: TypeUser | null = null;
  private static contactsCache: Map<string, TypeContact[]> = new Map();
  private static usersCache: Map<string, TypeUser> = new Map();
  private static cacheTimestamp: number = 0;
  private static readonly CACHE_DURATION = 1 * 60 * 1000; // 1 minute - shorter for real-time updates

  static escapeHTML(text: string): string {
    return text.replace(/[&<"']/g, function (m) {
      switch (m) {
        case "&":
          return "$amp;";
        case "<":
          return "&lt;";
        case '"':
          return "&quot;";
        default:
          return "&#039";
      }
    });
  }

  static hasInvalidChar(username: string): boolean {
    if (
      username.includes("<") ||
      username.includes('"') ||
      username.includes("<") ||
      username.includes(">") ||
      username.includes("&") ||
      username.includes('"')
    ) {
      return true;
    }
    return false;
  }

  /**
   * Checks if cache is still valid
   */
  private static isCacheValid(): boolean {
    return Date.now() - this.cacheTimestamp < this.CACHE_DURATION;
  }

  /**
   * Clears all cached data
   */
  static clearCache(): void {
    this.currentUserCache = null;
    this.contactsCache.clear();
    this.usersCache.clear();
    this.cacheTimestamp = 0;
  }

  /**
   * Clears only contacts cache
   */
  static clearContactsCache(): void {
    this.contactsCache.clear();
  }

  /**
   * Gets current language code
   * @returns Language code
   */
  static getLanguage(): string {
    return localStorage.getItem("lang") ?? "en";
  }

  static setLanguage(code: string): void {
    localStorage.setItem("lang", code);
  }

  static isLoggedIn(): boolean {
    return sessionStorage.getItem("logged")
      ? sessionStorage.getItem("logged") === "true"
      : false;
  }

  static setLoggedIn(): void {
    sessionStorage.setItem("logged", "true");
  }

  static setLoggedOut(): void {
    this.onLogout();
  }

  /**
   * Gets the username
   * @returns Username
   */
  static getUsername(): string {
    return localStorage.getItem("login") ?? "Guest";
  }
  /**
   * Sets the current username
   * @param username Username
   */
  static setUsername(username: string) {
    localStorage.setItem("login", username);
  }

  /**
   * Gets the token
   * @returns Token
   */
  static getToken(): string | null {
    return localStorage.getItem("authToken");
  }

  static setToken(token: string) {
    localStorage.setItem("authToken", token);
  }

  static getDefaultProfile() {
    const profile = sessionStorage.getItem("profile");
    if (profile) {
      return JSON.parse(profile);
    }
    const userId = uuidv4();
    const newProfile: TypeUser = {
      id: userId,
      picture:
        "https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp",
      username: "Guest",
      email: "guest@42paris.fr",
      password: "42",
      contacts: [],
      friendRequests: [],
      gameHistory: [],
      status: EnumUserStatus.ONLINE,
      lastLogin: new Date().toISOString(),
      hasDoubleAuth: false,
      twoFactorAuthSecret: "",
      twoFactorQRCode: "",
    };

    // newProfile.gameHistory.push(
    //   {
    //     idPlayer1: userId,
    //     idPlayer2: "0",
    //     scorePlayer1: 1,
    //     scorePlayer2: 2,
    //     date: new Date().toISOString(),
    //   },
    //   {
    //     idPlayer1: userId,
    //     idPlayer2: "0",
    //     scorePlayer1: 3,
    //     scorePlayer2: 2,
    //     date: new Date().toISOString(),
    //   },
    //   {
    //     idPlayer1: userId,
    //     idPlayer2: "0",
    //     scorePlayer1: 1,
    //     scorePlayer2: 2,
    //     date: new Date().toISOString(),
    //   },
    //   {
    //     idPlayer1: userId,
    //     idPlayer2: "0",
    //     scorePlayer1: 3,
    //     scorePlayer2: 2,
    //     date: new Date().toISOString(),
    //   },
    //   {
    //     idPlayer1: userId,
    //     idPlayer2: "0",
    //     scorePlayer1: 1,
    //     scorePlayer2: 2,
    //     date: new Date().toISOString(),
    //   }
    // );
    sessionStorage.setItem("profile", JSON.stringify(newProfile));
    return newProfile;
  }

  /**
   * Logs a user in, uses API
   * @param data Login, password, and token(optional)
   * @param onsucces Function to be called if login is successful
   * @param onfailure Function to be called if login fails
   */
  static onLogin(
    data: { login: string; password: string; token?: string },
    onsuccess: successHandler<TypeLoginResponse>,
    onfailure?: failureHandler,
  ) {
    ft_api.user
      .login(data)
      .then((response: TypeLoginResponse) => {
        ft_Context.setToken(response.token);
        if (response.login !== undefined && response.login !== null) {
          ft_Context.setUsername(response.login);
        }
        ft_Context.setLoggedIn();

        setupWebsocket();
        onsuccess(response);
      })
      .catch(() => {
        if (onfailure) {
          onfailure();
        }
      });
  }

  static onUser(
    onSuccess: (response: TypeUser) => void,
    onFailure: () => void,
  ) {
    ft_api.user
      .getByUsername(ft_Context.getUsername())
      .then((response) => {
        onSuccess(response);
      })
      .catch(() => {
        ft_Context.setLoggedOut();
        onFailure();
      });
  }

  /**
   * Gets all data for the user specified by ID, uses cache when possible
   * @param id
   * @param onSuccess
   * @param onFailure
   */
  static onUserId(
    id: string,
    onSuccess: (response: TypeUser) => void,
    onFailure: () => void,
  ) {
    // Check cache first
    if (this.isCacheValid() && this.usersCache.has(id)) {
      onSuccess(this.usersCache.get(id)!);
      return;
    }
    ft_api.user
      .get(id)
      .then((response) => {
        // Cache the result
        this.usersCache.set(id, response);
        this.cacheTimestamp = Date.now();
        onSuccess(response);
      })
      .catch(() => {
        onFailure();
      });
  }

  /**
   * @todo Handling connexion when 2FA is enabled
   * @param onSucces
   * @param onFailure
   */
  static on2FA(
    data: { login: string; code: string },
    onsuccess: successHandler<void>,
    onfailure?: failureHandler,
  ) {
    ft_api.user
      .verify2fa({ login: data.login, code: data.code })
      .then((response) => {
        ft_Context.setUsername(data.login);
        ft_Context.setToken(response.token);
        onsuccess();
      })
      .catch(() => {
        if (onfailure) {
          onfailure();
        }
      });
  }

  static onSignup(
    user: UserCreation,
    onsuccess: successHandler<TypeUser>,
    onfailure?: failureHandler,
  ) {
    ft_api.user
      .create(user)
      .then((response: TypeUser) => {
        onsuccess(response);
      })
      .catch(() => {
        if (onfailure) {
          onfailure();
        }
      });
  }

  static onAcceptFriend(
    userId: string,
    friendId: string,
    onSucces: (response: TypeContact) => void,
    onFailure: () => void,
  ) {
    ft_api.friend
      .add({
        userId: userId,
        friendId: friendId,
        status: EnumContactRelation.FRIEND,
        chatList: [],
      })
      .then((value) => {
        onSucces(value);
      })
      .catch(() => {
        onFailure();
      });
  }

  static onEachContact(
    userId: string,
    onSucces: (response: TypeContact) => void,
    onFailure: () => void,
  ) {
    // Check cache first
    if (this.isCacheValid() && this.contactsCache.has(userId)) {
      const contacts = this.contactsCache.get(userId)!;
      contacts.forEach((contact) => {
        onSucces(contact);
      });
      return;
    }
    ft_api.friend
      .get(userId)
      .then((entry) => {
        // Cache the result
        this.contactsCache.set(userId, entry);
        this.cacheTimestamp = Date.now();
        entry.forEach((contact) => {
          onSucces(contact);
        });
      })
      .catch(() => {
        console.error(`=> cannot get friend list`);
        onFailure();
      });
  }

  /**
   * Retrieves information about current user (with caching)
   * @param onsuccess Function to execute when API call is successful
   * @param onfailure Function to execute when API call fails
   */
  static onCurrentUser(
    onsuccess: successHandler<TypeUser>,
    onfailure?: failureHandler,
  ) {
    // Check cache first
    if (this.isCacheValid() && this.currentUserCache) {
      onsuccess(this.currentUserCache);
      return;
    }

    ft_api.user
      .getByUsername(ft_Context.getUsername())
      .then((user) => {
        // Cache the result
        this.currentUserCache = user;
        this.cacheTimestamp = Date.now();
        onsuccess(user);
      })
      .catch(() => {
        if (onfailure) {
          onfailure();
        }
      });
  }

  static onUpdateUser(
    profile: UserCreation,
    onsuccess: successHandler<TypeUser>,
    onfailure?: failureHandler,
  ) {
    ft_api.user
      .update(profile)
      .then((user) => {
        // Update cache
        this.currentUserCache = user;
        this.cacheTimestamp = Date.now();
        onsuccess(user);
      })
      .catch(() => {
        console.error("=> failed to update user");
        if (onfailure) {
          onfailure();
        }
      });
  }

  /**
   * When user logs out
   */
  static onLogout(): void {
    this.clearCache();
    sessionStorage.removeItem("logged");
    localStorage.removeItem("login");
    localStorage.removeItem("authToken");
    LiveChatPanel.destroyInstance();
    getWebSocket()?.close();
  }

  /**
   * Forces refresh of cached data
   */
  static refreshCache(): void {
    this.clearCache();
  }

  /**
   * Updates contacts cache when a new contact is added
   */
  static invalidateContactsCache(userId: string): void {
    this.contactsCache.delete(userId);
  }

  /**
   * Updates user cache when user data changes
   */
  static invalidateUserCache(userId: string): void {
    this.usersCache.delete(userId);
    if (this.currentUserCache && this.currentUserCache.id === userId) {
      this.currentUserCache = null;
    }
  }

  static onStatistics(
    user: TypeUser,
    onsuccess: (stats: TypeStats) => void,
    onfailure?: () => void,
  ) {
    ft_api.game
      .getGameHistory(user.id)
      .then((history) => {
        const stats: TypeStats = {
          win: 0,
          loss: 0,
          rate: 0,
          total: history.length,
          score: 0,
        };
        history.forEach((value) => {
          if (String(value.player1Id) === String(user.id)) {
            stats.score += value.score1;
          } else if (String(value.player2Id) === String(user.id)) {
            stats.score += value.score2;
          }
          if (String(value.winnerId) == String(user.id)) {
            stats.win++;
          } else {
            stats.loss++;
          }
        });
        if (stats.total > 0) {
          stats.rate = (stats.win / stats.total) * 100;
          stats.rate = Math.round(stats.rate);
        }
        onsuccess(stats);
      })
      .catch(() => {
        console.log("=> failed to get game history");
        if (onfailure) {
          onfailure();
        }
      });
  }

  static accepteInviteRemote(gameId: string) {
    localStorage.setItem("inviteRemote", gameId);
  }

  static isInviteRemote(): boolean {
    const gameId = localStorage.getItem("inviteRemote");
    if (gameId) {
      return true;
    } else {
      return false;
    }
  }

  static getInviteRemote() {
    return localStorage.getItem("inviteRemote");
  }

  static clearInviteRemote() {
    localStorage.removeItem("inviteRemote");
  }
}

export default ft_Context;
