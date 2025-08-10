enum E_MessageType {
	TEXT = "text",
	PROFILE = "profile",
	MP = "mp",
	TOURNAMENT = "tournament"
}

class Message {
	id: string;
	authorId: string;
	content: string;
	date: string;
	type: E_MessageType;
	constructor(id: string, authorId: string, content: string, date: string, type: E_MessageType) {
		this.id = id;
		this.authorId = authorId;
		this.content = content;
		this.date = date;
		this.type = type;
	}
}

export { Message, E_MessageType }
