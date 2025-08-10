import { I_GameType } from "../I_Game.js";
import { A_SQL } from "./A_SQL.js";

class GameSQL extends A_SQL {
    private static instance: GameSQL;
    public static getGameInstance(): GameSQL {
        if (!GameSQL.instance) {
            GameSQL.instance = new GameSQL();
        }
        return GameSQL.instance;
    }
    public addGameHistory(player1Id: string, player2Id: string, score1: number, score2: number, winnerId: string): Promise<void> {
        return new Promise((resolve, reject) => {
            const sql = `INSERT INTO game_history (player1Id, player2Id, score1, score2, winnerId, date) VALUES (?, ?, ?, ?, ?, datetime('now'))`;
            this.db.run(sql, [player1Id, player2Id, score1, score2, winnerId], function(err) {
                if (err) {
                    return reject("Error while adding game history: " + err.message);
                }
                const id = this.lastID;
                const date = new Date().toISOString();
                A_SQL.GameHistoryList.push({ id, player1Id, player2Id, player1Name: A_SQL.UsersList.find(user => user.id === player1Id)?.username || "Unknown Player 1", player2Name: A_SQL.UsersList.find(user => user.id === player2Id)?.username || "Unknown Player 2", score1, score2, winnerId, date });
                A_SQL.UsersList.forEach(user => {
                    if (user.id === player1Id) {
                        user.gameHistory.push({ id, player1Id, player2Id, player1Name: A_SQL.UsersList.find(user => user.id === player1Id)?.username || "Unknown Player 1", player2Name: A_SQL.UsersList.find(user => user.id === player2Id)?.username || "Unknown Player 2", score1, score2, winnerId, date });
                    } else if (user.id === player2Id) {
                        user.gameHistory.push({ id, player1Id, player2Id, player1Name: A_SQL.UsersList.find(user => user.id === player1Id)?.username || "Unknown Player 1", player2Name: A_SQL.UsersList.find(user => user.id === player2Id)?.username || "Unknown Player 2", score1, score2, winnerId, date });
                    }
                });
                console.log(`Game history added successfully for players ${player1Id} and ${player2Id}.`);
                resolve();
            });
        });
    }
    public getGameHistory(): Promise<any[]> {
        return new Promise((resolve, reject) => {
            const sql = `SELECT * FROM game_history`;
            this.db.all(sql, [], (err, rows) => {
                if (err) {
                    return reject("Error while fetching game history: " + err.message);
                }
                console.log(`Fetched ${rows.length} game history records.`);
                resolve(rows);
            });
        });
    }
    public getGameHistoryByPlayerId(playerId: string): I_GameType[] {
        return A_SQL.GameHistoryList.filter(game => game.player1Id === playerId || game.player2Id === playerId).map(game => ({
            id: game.id,
            player1Id: game.player1Id,
            player1Name: A_SQL.UsersList.find(user => user.id === game.player1Id)?.username || "Unknown Player 1",
            player2Id: game.player2Id,
            player2Name: A_SQL.UsersList.find(user => user.id === game.player2Id)?.username || "Unknown Player 2",
            score1: game.score1,
            score2: game.score2,
            winnerId: game.winnerId,
            date: game.date || "Unknown Date"
        }));
    }
    public deleteGameHistoryById(id: number): Promise<void> {
        return new Promise((resolve, reject) => {
            const sql = `DELETE FROM game_history WHERE id = ?`;
            this.db.run(sql, [id], function(err) {
                if (err) {
                    return reject("Error while deleting game history: " + err.message);
                }
                A_SQL.GameHistoryList = A_SQL.GameHistoryList.filter(game => game.id !== id);
                A_SQL.UsersList.forEach(user => {
                    user.gameHistory = user.gameHistory.filter(game => game.id !== id);
                });
                console.log(`Game history with ID ${id} deleted successfully.`);
                resolve();
            });
        });
    }
    public deleteGameHistoryByPlayerId(playerId: string): Promise<void> {
        return new Promise((resolve, reject) => {
            const sql = `DELETE FROM game_history WHERE player1Id = ? OR player2Id = ?`;
            this.db.run(sql, [playerId, playerId], function(err) {
                if (err) {
                    return reject("Error while deleting game history for player: " + err.message);
                }
                A_SQL.GameHistoryList = A_SQL.GameHistoryList.filter(game => game.player1Id !== playerId && game.player2Id !== playerId);
                A_SQL.UsersList.forEach(user => {
                    user.gameHistory = user.gameHistory.filter(game => game.player1Id !== playerId && game.player2Id !== playerId);
                });
                console.log(`Game history for player ${playerId} deleted successfully.`);
                resolve();
            });
        });
    }
}

export { GameSQL };