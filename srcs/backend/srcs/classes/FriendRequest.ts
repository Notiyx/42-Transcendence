enum E_FriendRequestStatus {
	ONGOING = "ongoing",
	INCOMING = "incoming",
	ACCEPTED = "accepted",
	DECLINED = "declined",
}

class FriendRequest {
	fromId: string;
	toId: string;
	status: E_FriendRequestStatus;
	constructor(fromId: string, toId: string, status: E_FriendRequestStatus) {
		this.fromId = fromId;
		this.toId = toId;
		this.status = status;
	}
}

export { FriendRequest, E_FriendRequestStatus }
