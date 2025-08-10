import { Contact, E_ContactStatus } from "../Contact.js";
import { FriendRequest } from "../FriendRequest.js";
import { E_MessageType, Message } from "../Message.js";
import { E_UserStatus } from "../User.js";
import { A_SQL } from "./A_SQL.js";
import { FriendRequestSQL, testFriendRequestSQL } from "./FriendRequestSQL.js";

class ContactSQL extends A_SQL {
	private static instance: ContactSQL;
	public static getContactInstance(): ContactSQL {
		if (!ContactSQL.instance) {
			ContactSQL.instance = new ContactSQL();
		}
		return ContactSQL.instance;
	}
	public addContact(contact: Contact): Promise<void> {
		return new Promise((resolve, reject) => {
			if (!contact.id || !contact.friendId) {
				return reject("Contact ID and Friend ID are required.");
			}
			const existingContact = A_SQL.ContactsList.find(c => c.id === contact.id && c.friendId === contact.friendId );
			if (existingContact) {
				return reject(`Contact with ID ${contact.id} and Friend ID ${contact.friendId} already exists.`);
			}
			const userExists = A_SQL.UsersList.some(user => user.id === contact.friendId);
			if (!userExists) {
				return reject(`User with ID ${contact.friendId} does not exist.`);
			}
			const sql = `INSERT INTO contacts (id, friendId, status, chatList) VALUES (?, ?, ?, ?), (?, ?, ?, ?)`;
			this.db.run(sql, [
				contact.id, contact.friendId, contact.status, JSON.stringify(contact.chatList),
				contact.friendId, contact.id, contact.status, JSON.stringify(contact.chatList)
			], (err) => {
				if (err) {
					return reject("Error while adding contacts: " + err.message);
				}
				FriendRequestSQL.getFriendRequestInstance().deleteFriendRequest(contact.id, contact.friendId).then(() => {
					console.log(`Friend request from ${contact.id} to ${contact.friendId} deleted successfully.`);
				}).catch((err) => {
					console.log(`Trying to delete friend request in reverse direction...`);
					FriendRequestSQL.getFriendRequestInstance().deleteFriendRequest(contact.friendId, contact.id).then(() => {
						console.log(`Friend request from ${contact.friendId} to ${contact.id} deleted successfully.`);
					}).catch((err2) => {
						console.error(`Error deleting friend request in both directions:`, err, err2);
					});
				});
				A_SQL.ContactsList.push(contact);
				contact.connected = E_UserStatus.DISCONNECTED;
				A_SQL.ContactsList.push(new Contact(contact.friendId, contact.id, contact.status, contact.connected, contact.chatList));
				A_SQL.UsersList.forEach(user => {
					if (user.id === contact.id) {
						user.contacts.push(contact);
					} else if (user.id === contact.friendId) {
						user.contacts.push(new Contact(contact.friendId, contact.id, contact.status, contact.connected, contact.chatList));
					}
				});
				console.log(`Contact with ID ${contact.id} added successfully.`);
				resolve();
			});
		});
	}
	public getContactUserByFriendId(id: string, friendId: string): Contact | null {
		return A_SQL.ContactsList.find(contact => contact.id === id && contact.friendId === friendId) || null;
	}
	public getContactById(id: string): Contact | null {
		return A_SQL.ContactsList.find(contact => contact.id === id) || null;
	}
	public getAllContactsPlayerId(playerId: string): Contact[] {
		return A_SQL.ContactsList.filter(contact => contact.id === playerId);
	}
	public getContactsByFriendId(friendId: string): Contact[] {
		return A_SQL.ContactsList.filter(contact => contact.friendId === friendId);
	}
	public getContactsByStatus(status: E_ContactStatus): Contact[] {
		return A_SQL.ContactsList.filter(contact => contact.status === status);
	}
	public getContactByUserIdAndStatus(userId: string, status: E_ContactStatus): Contact[] {
		return A_SQL.ContactsList.filter(req => req.id === userId && req.status === status);
	}
	public updateChatList(friendId: string, contactId: string, chatList: Array<Message>): Promise<void> {
		return new Promise((resolve, reject) => {
			const contact = this.getContactUserByFriendId(contactId, friendId);
			if (!contact) {
				return reject(`Contact with ID ${contactId} and friend ID ${friendId} does not exist.`);
			}
			
			A_SQL.ContactsList.forEach(c => {
				if ((c.id === contactId && c.friendId === friendId) || (c.id === friendId && c.friendId === contactId)) {
					c.chatList = chatList;
				}
			});
			A_SQL.UsersList.forEach(user => {
				user.contacts.forEach(c => {
					if ((c.id === contactId && c.friendId === friendId) || (c.id === friendId && c.friendId === contactId)) {
						c.chatList = chatList;
					}
				});
			});
			const sql = `UPDATE contacts SET chatList = ? WHERE (friendId = ? AND id = ?) OR (friendId = ? AND id = ?)`;
			this.db.run(sql, [JSON.stringify(chatList), friendId, contactId, contactId, friendId], function (err) {
				if (err) {
					return reject("Error while updating chat list: " + err.message);
				}
				console.log(`Chat list for contact between ${contactId} and ${friendId} updated successfully.`);
				resolve();
			});
		});
	}
	public updateContact(contact: Contact): Promise<void> {
		return new Promise((resolve, reject) => {
			const sql = `UPDATE contacts SET friendId = ?, status = ?, chatList = ? WHERE id = ?`;
			this.db.run(sql, [contact.friendId, contact.status, JSON.stringify(contact.chatList), contact.id], function (err) {
				if (err) {
					return reject("Error while updating contact: " + err.message);
				}
				const index = A_SQL.ContactsList.findIndex(c => c.id === contact.id);
				if (index !== -1) {
					A_SQL.ContactsList[index] = contact;
				}
				A_SQL.UsersList.forEach(user => {
					if (user.id === contact.id) {
						const existingContact = user.contacts.find(c => c.id === contact.id && c.friendId === contact.friendId);
						if (existingContact) {
							existingContact.status = contact.status;
						}
					}
				});
				console.log(`Contact with ID ${contact.id} updated successfully.`);
				resolve();
			});
		});
	}
	public deleteContact(id: string, friendID: string): Promise<void> {
		return new Promise((resolve, reject) => {
			const sql = `DELETE FROM contacts WHERE (id = ? AND friendId = ?) OR (id = ? AND friendId = ?)`;
			this.db.run(sql, [id, friendID, friendID, id], function (err) {
				if (err) {
					return reject("Error while deleting contact: " + err.message);
				}
				A_SQL.ContactsList = A_SQL.ContactsList.filter(c => !((c.id === id && c.friendId === friendID) || (c.id === friendID && c.friendId === id)));
				A_SQL.UsersList.forEach(user => {
					user.contacts = user.contacts.filter(c => !((c.id === id && c.friendId === friendID) || (c.id === friendID && c.friendId === id)));
				});
				console.log(`Contact between ${id} and ${friendID} deleted successfully.`);
				resolve();
			});
		});
	}
	public deleteAllContact(id: string): Promise<void> {
		return new Promise((resolve, reject) => {
			const sql = `DELETE FROM contacts WHERE id = ? OR friendId = ?`;
			this.db.run(sql, [id, id], function (err) {
				if (err) {
					return reject("Error while deleting all contacts for user: " + err.message);
				}
				A_SQL.ContactsList = A_SQL.ContactsList.filter(c => c.id !== id && c.friendId !== id);
				A_SQL.UsersList.forEach(user => {
					user.contacts = user.contacts.filter(c => c.id !== id && c.friendId !== id);
				});
				console.log(`All contacts for user with ID ${id} deleted successfully.`);
				resolve();
			});
		});
	}
}

async function testContactSQL() {
	// const contactSQL = ContactSQL.getContactInstance();
	// const newContact = new Contact("1", "2", E_ContactStatus.FRIEND, []);
	// await contactSQL.addContact(newContact);
	// const cachedContact = contactSQL.getContactById("1");
	// if (cachedContact) {
	// 	console.log("Contact found with ID:", cachedContact.id);
	// }
	// const isoWithSpace = new Date().toISOString().replace("T", " ").slice(0, 19); // Format: YYYY-MM-DD HH:mm:ss a utiliser pour mettre la date sur les messages pour christian
	// const chatList = [new Message("1", "2", "Hello", isoWithSpace, E_MessageType.TEXT), new Message("2", "1", "Hi there!", isoWithSpace, E_MessageType.TEXT), new Message("1", "2", "How are you?", isoWithSpace, E_MessageType.MP)];
	// await contactSQL.updateChatList("1", "2", chatList);
	// const updatedContact = contactSQL.getContactById("1");
	// if (updatedContact) {
	// 	console.log("Chat list updated for contact with ID:", updatedContact.id);
	// 	console.log("Chat list:", updatedContact.chatList);
	// }
	// await contactSQL.updateContact(new Contact("1", "2", E_ContactStatus.BLOCKED, chatList));
	// const updatedCachedContact = contactSQL.getContactById("1");
	// if (updatedCachedContact) {
	// 	console.log("Contact updated with new chat list for ID:", updatedCachedContact.id);
	// }
	// /* 	await contactSQL.deleteContact("1");
}

export { ContactSQL, testContactSQL };
