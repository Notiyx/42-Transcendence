import sqlite3 from "sqlite3"
import { E_UserStatus, User } from "../User.js";
import { E_FriendRequestStatus, FriendRequest } from "../FriendRequest.js";
import { Contact } from "../Contact.js";
import { I_GameType } from "../I_Game.js";

function formatTimeStamp(timestamp: string): string {
    if (!timestamp) {
        return new Date().toISOString();
    }
    const date = new Date(timestamp);
    return date.toISOString().replace("T", " ").slice(0, 19);
}

class SQLService {
	private static instance: SQLService;
    private _database: sqlite3.Database | null = null;
    private _isConnected: boolean = false;
    private readonly dbName: string = "transcendence.db";

    private constructor() {}

    public static getInstance(): SQLService {
        if (!SQLService.instance) {
            SQLService.instance = new SQLService();
        }
        return SQLService.instance;
    }


    public get database(): sqlite3.Database {
        if (!this._isConnected) {
            throw new Error("Database is not connected. Please call launchDatabase() first.");
        }
        return this._database!;
    }

    public launchDatabase(): Promise<void> {
        return new Promise((resolve, reject) => {
            if (this._isConnected) {
                console.log("Database connection is already established.");
                return resolve();
            }

            this._database = new sqlite3.Database(this.dbName, sqlite3.OPEN_READWRITE | sqlite3.OPEN_CREATE, (err: Error | null) => {
                if (err) {
                    console.error("Error connecting to the database:", err.message);
                    return reject("Failed to connect to the database.");
                }
                console.log("Connected to the database successfully.");
                this._isConnected = true;
                resolve();
            });
        });
    }

    public initializeTables(): Promise<void> {
        return new Promise((resolve, reject) => {
            this.database.serialize(() => {
                this.database.run("PRAGMA foreign_keys = ON", (err) => {
                    if (err) return reject(`Error enabling foreign keys: ${err.message}`);
                });
                this.database.run("CREATE TABLE IF NOT EXISTS users (id LONGTEXT UNIQUE, username TEXT UNIQUE NOT NULL, picture TEXT, email TEXT UNIQUE NOT NULL, password TEXT NOT NULL, lastLogin DATETIME, status INTEGER, hasDoubleAuth INTEGER DEFAULT 0 CHECK (hasDoubleAuth IN (0, 1)), twoFactorAuthSecret TEXT DEFAULT '', twoFactorQRCode TEXT DEFAULT '')", (err) => {
                    if (err) return reject(`Error in creating users table: ${err.message}`);
                });

                this.database.run("CREATE TABLE IF NOT EXISTS contacts (id_n INTEGER PRIMARY KEY AUTOINCREMENT, id LONGTEXT NOT NULL, friendId LONGTEXT NOT NULL, status INTEGER, chatList LONGTEXT DEFAULT '{}', FOREIGN KEY(id) REFERENCES users(id), FOREIGN KEY(friendId) REFERENCES users(id))", (err) => {
                    if (err) return reject(`Error in creating contacts table: ${err.message}`);
                });

                this.database.run("CREATE TABLE IF NOT EXISTS game_history (id INTEGER PRIMARY KEY AUTOINCREMENT, player1Id LONGTEXT NOT NULL, player2Id LONGTEXT NOT NULL, score1 INTEGER NOT NULL, score2 INTEGER NOT NULL, winnerId LONGTEXT NOT NULL, date DATETIME NOT NULL)", (err) => {
                    if (err) return reject(`Error in creating game_history table: ${err.message}`);
                });

                this.database.run("CREATE TABLE IF NOT EXISTS friend_requests (id INTEGER PRIMARY KEY AUTOINCREMENT, fromId LONGTEXT NOT NULL, toId LONGTEXT NOT NULL, status TEXT NOT NULL, FOREIGN KEY(fromId) REFERENCES users(id), FOREIGN KEY(toId) REFERENCES users(id))", (err) => {
                    if (err) return reject(`Error in creating friend_requests table: ${err.message}`);
                    console.log("All tables have been initialized successfully.");
                    this.loadCachedSQL()
                    resolve();
                });
            });
        });
    }
    private loadCachedSQL(): Promise<void> {
        return new Promise((resolve, reject) => {
            const sql = `SELECT * FROM users`;
            this.database.all(sql, [], (err, rows: User[]) => {
                if (err) {
                    return reject("Error while loading users from cache: " + err.message);
                }
                A_SQL.UsersList = rows.map(row => new User(row.id, row.picture, row.username, row.email, row.password, [], [], [], row.status, formatTimeStamp(row.lastLogin), row.hasDoubleAuth, row.twoFactorAuthSecret, row.twoFactorQRCode));
                console.log(`${A_SQL.UsersList.length} users loaded into cache.`);
				const friendRequestSql = `SELECT * FROM friend_requests`;
				this.database.all(friendRequestSql, [], (err, rows: FriendRequest[]) => {
                    if (err) {
                        return reject("Error while loading friend requests from cache: " + err.message);
					}
					A_SQL.FriendRequestsList = rows.map(row => new FriendRequest(row.fromId, row.toId, row.status));
					console.log(`${A_SQL.FriendRequestsList.length} friend requests loaded into cache.`);

                    const contactSql = `SELECT * FROM contacts`;
                    this.database.all(contactSql, [], (err, rows: any[]) => {
                        if (err) {
                            return reject("Error while loading contacts from cache: " + err.message);
                        }
                        A_SQL.ContactsList = rows.map(row => new Contact(row.id, row.friendId, row.status, E_UserStatus.DISCONNECTED, JSON.parse(row.chatList || [])));
                        console.log(`${A_SQL.ContactsList.length} contacts loaded into cache.`);
                        A_SQL.UsersList.forEach(user => {
                            user.contacts = A_SQL.ContactsList.filter(contact => (contact.id === user.id));
                            user.friendRequests = [];
                            A_SQL.FriendRequestsList.forEach(request => {
                                if (request.fromId === user.id || request.toId === user.id) {
                                    if (request.fromId === user.id)
                                    {
                                        user.friendRequests.push(request);
                                    } else {
                                        user.friendRequests.push(new FriendRequest(request.fromId, request.toId, E_FriendRequestStatus.INCOMING));
                                    }
                                }
                            });
                            console.log(`User ${user.username} has ${user.contacts.length} contacts and ${user.friendRequests.length} friend requests.`);
                        });
                        this.database.all("SELECT * FROM game_history", [], (err, rows: I_GameType[]) => {
                            if (err) {
                                return reject("Error while loading game history from cache: " + err.message);
                            }
                            const namePlayer1 = A_SQL.UsersList.find(user => user.id === rows[0].player1Id)?.username || "Unknown Player 1";
                            const namePlayer2 = A_SQL.UsersList.find(user => user.id === rows[0].player2Id)?.username || "Unknown Player 2";
                            A_SQL.GameHistoryList = rows.map(row => ({ id: row.id, player1Id: row.player1Id, player1Name: namePlayer1, player2Id: row.player2Id, player2Name: namePlayer2, score1: row.score1, score2: row.score2, winnerId: row.winnerId, date: formatTimeStamp(row.date) }));
                            console.log(`${A_SQL.GameHistoryList.length} game history records loaded into cache.`);
                            A_SQL.GameHistoryList.forEach(game => {
                                const player1 = A_SQL.UsersList.find(user => user.id === game.player1Id);
                                const player2 = A_SQL.UsersList.find(user => user.id === game.player2Id);
                                if (player1) {
                                    player1.gameHistory.push(game);
                                }
                                if (player2) {
                                    player2.gameHistory.push(game);
                                }
                            });
                            console.log("Cache loaded successfully.");
                            console.log(A_SQL.UsersList);
                            A_SQL.UsersList.forEach(user => {
                                console.log(`User ${user.username} has ${user.contacts.length} contacts and ${user.friendRequests.length} friend requests.`);
                                console.log(user.contacts);
                                console.log(user.friendRequests);
                            });
                            resolve();
                        });
                    });
				});
            });
		});
	}
    public closeDatabase(): Promise<void> {
        return new Promise((resolve, reject) => {
            if (!this._isConnected) {
                return resolve();
            }
            this.database.close((err) => {
                if (err) {
                    console.error("Error closing the database:", err.message);
                    return reject(err);
                }
                this._isConnected = false;
                console.log("Database closed successfully.");
                resolve();
            });
        });
    }
}

abstract class A_SQL {
    protected db: sqlite3.Database;
    public static UsersList: User[] = [];
	public static ContactsList: Contact[] = [];
	public static FriendRequestsList: FriendRequest[] = [];
    public static GameHistoryList: I_GameType[] = [];
    constructor() {
        this.db = SQLService.getInstance().database;
    }
}

export { A_SQL, SQLService };
