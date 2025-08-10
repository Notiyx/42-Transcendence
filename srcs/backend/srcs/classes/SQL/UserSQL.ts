import { E_UserStatus, User } from "../User.js";
import { A_SQL } from "./A_SQL.js";
import bcrypt from "bcrypt";
import { ContactSQL } from "./ContactSQL.js";
import { FriendRequest } from "../FriendRequest.js";
import { FriendRequestSQL } from "./FriendRequestSQL.js";
import { GameSQL } from "./GameSQL.js";
import { E_ContactStatus } from "../Contact.js";

class UserSQL extends A_SQL {
    private static instance: UserSQL;
    public static getUserInstance(): UserSQL {
        if (!UserSQL.instance) {
            UserSQL.instance = new UserSQL();
        }
        return UserSQL.instance;
    }

    public addNewUser(user: User): Promise<string> {
        return new Promise((resolve, reject) => {
            const sql = `INSERT INTO users (id, username, picture, email, password, lastlogin, status, hasDoubleAuth) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
            this.db.run(sql, [user.id, user.username, user.picture, user.email, user.password, user.lastLogin, user.status, user.hasDoubleAuth ? 1 : 0], function(err) {
                if (err) {
                    return reject("Error while adding a new user: " + err.message);
                }
                console.log(`User ${user.username} added successfully with ID ${this.lastID}.`);
                A_SQL.UsersList.push(user);
                resolve(user.id);
            });
        });
    }
    public getUserById(id: string): User | null {
        return A_SQL.UsersList.find(user => user.id === id) || null;
    }
    public getUserByUsername(username: string): User | null {
        return A_SQL.UsersList.find(user => user.username === username) || null;
    }

    public getUserByEmail(email: string): User | null {
        return A_SQL.UsersList.find(user => user.email === email) || null;
    }

    public getPasswordByUsernameOrEmailOrId(idOrEmail: string): string {
        const user = A_SQL.UsersList.find(user => user.id === idOrEmail || user.email === idOrEmail || user.username === idOrEmail);
        return user ? user.password : "";
    }
    public getUserByEmailOrUsername(login: string): User | null {
        return A_SQL.UsersList.find(user => user.email === login || user.username === login) || null;
    }
    public gettwoFactorAuthSecret(id: string): [secret: string, otpauth_url: string] | string {
        const user = A_SQL.UsersList.find(user => user.id === id);
        return user ? user.twoFactorAuthSecret : "";
    }
    public settwoFactorData(id: string, secret: string, otpauth_url: string): Promise<void> {
        return new Promise((resolve, reject) => {
            const sql = `UPDATE users SET twoFactorAuthSecret = ?, twoFactorQRCode = ? WHERE id = ?`;
            this.db.run(sql, [secret, otpauth_url, id], function(err) {
                if (err) {
                    return reject("Error while setting 2FA secret: " + err.message);
                }
                console.log(`2FA secret for user ${id} updated successfully.`);
                resolve();
            });
        });
    }

    public updateUser(user: User): Promise<void> {
        return new Promise((resolve, reject) => {
            const sql = `UPDATE users SET username = ?, picture = ?, email = ?, lastlogin = ?, status = ?  WHERE id = ?`;
            this.db.run(sql, [user.username, user.picture, user.email, user.lastLogin, user.status, user.id], function(err) {
                if (err) {
                    return reject("Error while updating user: " + err.message);
                }
                const index = A_SQL.UsersList.findIndex(u => u.id === user.id);
                if (index !== -1) {
                    const oldUser = A_SQL.UsersList[index];
                    A_SQL.UsersList[index].username = user.username;
                    A_SQL.UsersList[index].picture = user.picture;
                    A_SQL.UsersList[index].email = user.email;
                    A_SQL.UsersList[index].lastLogin = user.lastLogin;
                    A_SQL.UsersList[index].status = user.status;
                }
                console.log(`User ${user.username} updated successfully.`);
                resolve();
            });
        });
    }
    public update2FAStatus(id: string, hasDoubleAuth: boolean): Promise<void> {
        return new Promise((resolve, reject) => {
            const sql = `UPDATE users SET hasDoubleAuth = ? WHERE id = ?`;
            this.db.run(sql, [hasDoubleAuth ? 1 : 0, id], function(err) {
                if (err) {
                    return reject("Error while updating 2FA status: " + err.message);
                }
                const user = A_SQL.UsersList.find(u => u.id === id);
                if (user) {
                    user.hasDoubleAuth = hasDoubleAuth;
                }
                console.log(`User ${id} 2FA status updated to ${hasDoubleAuth}.`);
                resolve();
            });
        });
    }
    public updateStatus(id: string, status: E_UserStatus): Promise<void> {
        return new Promise((resolve, reject) => {
            const sql = `UPDATE users SET status = ? WHERE id = ?`;
            this.db.run(sql, [status, id], function(err) {
                if (err) {
                    return reject("Error while updating user status: " + err.message);
                }
                const user = A_SQL.UsersList.find(u => u.id === id);
                if (user) {
                    user.status = status;
                }
                console.log(`User ${id} status updated to ${status}.`);
                resolve();
            });
        });
    }
    public deleteUser(id: string): Promise<void> {
        return new Promise((resolve, reject) => {
            if (A_SQL.UsersList.findIndex(user => user.id === id) === -1) {
                return reject(`User with ID ${id} does not exist.`);
            }
            this.db.serialize(() => {
                FriendRequestSQL.getFriendRequestInstance().deleteFriendRequestsByUserId(id).catch(err => {
                    console.error("Error while deleting friend requests for user:", err);
                });
                ContactSQL.getContactInstance().deleteAllContact(id).catch(err => {
                    console.error("Error while deleting contacts for user:", err);
                });
                GameSQL.getGameInstance().deleteGameHistoryByPlayerId(id).catch(err => {
                    console.error("Error while deleting game history for user:", err);
                });
                const sql = `DELETE FROM users WHERE id = ?`;
                this.db.run(sql, [id], function(err) {
                    if (err) {
                        return reject("Error while deleting user: " + err.message);
                    }
                    A_SQL.UsersList = UserSQL.UsersList.filter(u => u.id !== id);
                    resolve();
                });
            });
        });
    }

    public isUsernameValid(username: string): boolean {
        return A_SQL.UsersList.some(user => user.username === username);
    }
    public isEmailValid(email: string): boolean {
        return A_SQL.UsersList.some(user => user.email === email);
    }
    public isUserIdAvailable(id: string): boolean {
        return A_SQL.UsersList.some(user => user.id === id);
    }
    public getAllUsers(): User[] {
        return UserSQL.UsersList;
    }
}

async function testDatabase() {
    const userSQL = new UserSQL();
    const hash = await bcrypt.hash("password", 10)
    await userSQL.addNewUser(new User("1", "admin", "admin", "admin@example.com", hash, [], [], [], E_UserStatus.ONLINE, Date.now().toString(), false, "", "")).then(() => {
        console.log("User added successfully");
    }).catch(err => {
        console.error("Error adding user:", err);
    });
    const hash2 = await bcrypt.hash("password", 10)
    await userSQL.addNewUser(new User("2", "user2", "dqmnn", "user2@example.com", hash2, [], [], [], E_UserStatus.ONLINE, Date.now().toString(), false, "", "")).then(() => {
        console.log("User added successfully");
    }).catch(err => {
        console.error("Error adding user 2 :", err);
    });
    const user = userSQL.getUserById("1");
    if (user) {
        console.log("User found:", user);
    } else {
        console.log("User not found");
    }
    const user2 = userSQL.getUserById("2");
    if (user2) {
        console.log("User 2 found:", user2);
    } else {
        console.log("User 2 not found");
    }
    const userByUsername = userSQL.getUserByUsername("admin");
    if (userByUsername) {
        console.log("User found by username:", userByUsername);
    }
    const userByEmail = userSQL.getUserByEmail("admin@example.com");
    if (userByEmail) {
        console.log("User found by email:", userByEmail);
    } else {
        console.log("User not found by email");
    }
    const allUsers = userSQL.getAllUsers();
    console.log("All users:", allUsers);
    GameSQL.getGameInstance().addGameHistory("1", "2", 10, 5, "1").then(() => {
        console.log("Game history added successfully");
    }).catch(err => {
        console.error("Error adding game history:", err);
    });
    // await userSQL.updateUser(new User("1", "admin_updated", "admin", "admin_updated@example.com", hash2, [], [], [], E_UserStatus.DISCONNECTED, Date.now().toString(), false, "", "")).then(() => {
    //     console.log("User updated successfully");
    // }).catch(err => {
    //     console.error("Error updating user:", err);
    // });
}

export { UserSQL, testDatabase };
