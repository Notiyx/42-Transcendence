import { E_FriendRequestStatus, FriendRequest } from "../FriendRequest.js";
import { A_SQL } from "./A_SQL.js";
import { UserSQL } from "./UserSQL.js";

class FriendRequestSQL extends A_SQL {
	private static instance: FriendRequestSQL;
	public static getFriendRequestInstance(): FriendRequestSQL {
		if (!FriendRequestSQL.instance) {
			FriendRequestSQL.instance = new FriendRequestSQL();
		}
		return FriendRequestSQL.instance;
	}
    public addFriendRequest(fromId: string, toId: string): Promise<void> {
        return new Promise((resolve, reject) => {
            if (fromId === toId) {
                return reject("Cannot send a friend request to yourself.");
            }
            const existID = A_SQL.UsersList.find(user => user.id === toId);
            if (!existID) {
                return reject(`User with ID ${toId} does not exist.`);
            }
            const existingRequest = A_SQL.FriendRequestsList.find(req => req.fromId === fromId && req.toId === toId);
            console.log("Existing request:", existingRequest);
            if (existingRequest) {
                if (existingRequest.status === E_FriendRequestStatus.ONGOING) {
                    return reject(`Friend request from ${fromId} to ${toId} already exists.`);
                } else if (existingRequest.status === E_FriendRequestStatus.ACCEPTED) {
                    return reject(`Friend request from ${fromId} to ${toId} has already been accepted.`);
                } else if (existingRequest.status === E_FriendRequestStatus.DECLINED) {
                    A_SQL.FriendRequestsList.splice(A_SQL.FriendRequestsList.indexOf(existingRequest), 1);
                    console.log(`Friend request from ${fromId} to ${toId} has been declined and removed from the list.`);
                }
            }
            const sql = `INSERT INTO friend_requests (fromId, toId, status) VALUES (?, ?, ?)`;
            this.db.run(sql, [fromId, toId, E_FriendRequestStatus.ONGOING], function(err) {
                if (err) {
                    return reject("Error while adding a new friend request: " + err.message);
                }
                A_SQL.UsersList.forEach(user => {
                    if (user.id === fromId) {
                        user.friendRequests.push(new FriendRequest(fromId, toId, E_FriendRequestStatus.ONGOING));
                    } else if (user.id === toId) {
                        user.friendRequests.push(new FriendRequest(fromId, toId, E_FriendRequestStatus.INCOMING));
                    }
                });
                A_SQL.FriendRequestsList.push(new FriendRequest(fromId, toId, E_FriendRequestStatus.ONGOING));
                resolve();
            });
        });
    }
    public getFriendRequest(fromId: string, toId: string): FriendRequest | null {
		return A_SQL.FriendRequestsList.find(req => req.fromId === fromId && req.toId === toId) || null;
	}
    public getFriendRequestsByUserId(userId: string): FriendRequest[] {
        const requests = A_SQL.UsersList.find(user => user.id === userId)?.friendRequests || [];
        if (requests.length === 0) {
            console.log(`No friend requests found for user ${userId}.`);
            return [];
        }
        console.log(`Found ${requests.length} friend requests for user ${userId}.`);
        return requests;
    }
    public getFriendRequestsByUserIdAndStatus(userId: string, status: E_FriendRequestStatus): FriendRequest[] {
        return A_SQL.FriendRequestsList.filter(req => (req.fromId === userId || req.toId === userId) && req.status === status);
    }
    public updateFriendRequestStatus(fromId: string, toId: string, status: E_FriendRequestStatus): Promise<void> {
        return new Promise((resolve, reject) => {
            const requestIndex = A_SQL.FriendRequestsList.findIndex(req => req.fromId === fromId && req.toId === toId);
            if (requestIndex === -1) {
                return reject(`Friend request from ${fromId} to ${toId} does not exist.`);
            }
            A_SQL.FriendRequestsList[requestIndex].status = status;
            const sql = `UPDATE friend_requests SET status = ? WHERE fromId = ? AND toId = ?`;
            this.db.run(sql, [status, fromId, toId], function(err) {
                if (err) {
                    return reject("Error while updating friend request status: " + err.message);
                }
                A_SQL.UsersList.forEach(user => {
                    if (user.id === fromId || user.id === toId) {
                        const userRequestIndex = user.friendRequests.findIndex(req => req.fromId === fromId && req.toId === toId);
                        if (userRequestIndex !== -1) {
                            user.friendRequests[userRequestIndex].status = user.id === fromId ? status : (status === E_FriendRequestStatus.ONGOING ? E_FriendRequestStatus.INCOMING : status);
                        }
                    }
                });
                resolve();
            });
        });
    }
    public deleteFriendRequest(fromId: string, toId: string): Promise<void> {
        return new Promise((resolve, reject) => {
            const requestIndex = A_SQL.FriendRequestsList.findIndex(req => req.fromId === fromId && req.toId === toId);
            if (requestIndex === -1) {
                return reject(`Friend request from ${fromId} to ${toId} does not exist.`);
            }
            A_SQL.FriendRequestsList.splice(requestIndex, 1);
            const sql = `DELETE FROM friend_requests WHERE fromId = ? AND toId = ?`;
            this.db.run(sql, [fromId, toId], function(err) {
                if (err) {
                    return reject("Error while deleting friend request: " + err.message);
                }
                A_SQL.UsersList.forEach(user => {
                    if (user.id === fromId || user.id === toId) {
                        const userRequestIndex = user.friendRequests.findIndex(req => req.fromId === fromId && req.toId === toId);
                        if (userRequestIndex !== -1) {
                            user.friendRequests.splice(userRequestIndex, 1);
                        }
                    }
                });
                resolve();
            });
        });
    }
    public deleteFriendRequestsByUserId(userId: string): Promise<void> {
        return new Promise((resolve, reject) => {
            const requestsToDelete = A_SQL.FriendRequestsList.filter(req => req.fromId === userId || req.toId === userId);
            if (requestsToDelete.length === 0) {
                return resolve();
            }
            A_SQL.FriendRequestsList = A_SQL.FriendRequestsList.filter(req => req.fromId !== userId && req.toId !== userId);
            const sql = `DELETE FROM friend_requests WHERE fromId = ? OR toId = ?`;
            this.db.run(sql, [userId, userId], function(err) {
                if (err) {
                    return reject("Error while deleting friend requests: " + err.message);
                }
                A_SQL.UsersList.forEach(user => {
                    user.friendRequests = user.friendRequests.filter(req => req.fromId !== userId && req.toId !== userId);
                });
                resolve();
            });
        });
    }
}

async function testFriendRequestSQL() {
    const friendRequestSQL = new FriendRequestSQL();
    try {
        // const userSQL = new UserSQL();
        // const user1 = await userSQL.getUserById("1");
        // const user2 = await userSQL.getUserById("2");
        // if (!user1 || !user2) {
        //     throw new Error("One or both users not found.");
        // }
        // await friendRequestSQL.addFriendRequest(user1.id, user2.id);
        // console.log("Friend request added successfully.");
        // const request = friendRequestSQL.getFriendRequest(user1.id, user2.id);
        // if (!request) {
        //     throw new Error("Friend request not found.");
        // }
        // console.log("Retrieved friend request:", request);
        // // await friendRequestSQL.updateFriendRequestStatus(user1.id, user2.id, E_FriendRequestStatus.ACCEPTED);
        // // console.log("Friend request status updated successfully.");
        // const requests = friendRequestSQL.getFriendRequestsByUserId(user1.id);
        // const request2 = friendRequestSQL.getFriendRequestsByUserId(user2.id);
        // console.log("Friend requests for user 1:", requests);
        // console.log("Friend requests for user 2:", request2);
/*         await friendRequestSQL.deleteFriendRequest(user1.id, user2.id);
        console.log("Friend request deleted successfully."); */
    } catch (error) {
        console.error("Error in FriendRequestSQL operations:", error);
    }
}

export { FriendRequestSQL, testFriendRequestSQL };