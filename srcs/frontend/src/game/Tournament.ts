import Game, { EGameState, EGameType } from "./Game.js";
import ft_api from "../components/ft_axios.js";
import ft_Context from "../components/ft_context.js";
import {
  EnumMessageType,
  EnumWebSocketType,
  type TypeMessage,
  type TypeUser,
  type WebSocketType,
} from "../@types/ft_types.d";
import { setGameInstance } from "../pages/ft_play.js";
import { getWebSocket } from "../components/ft_websocket.js";
import i18next from "i18next";

export class TournamentGame extends Game {
  private _player1Alias: string;
  private _player2Alias: string;
  private _tournamentGameNum: number;

  constructor(
    player1Alias: string,
    player2Alias: string,
    tournamentGameNum: number,
    id: string,
    state: EGameState,
    type: EGameType,
    userId: string,
    userNum: number,
  ) {
    super(id, state, type, userId, userNum);
    this._player1Alias = player1Alias;
    this._player2Alias = player2Alias;
    this._tournamentGameNum = tournamentGameNum;
    this.announceNextTournament(this._player1Alias, this._player2Alias);
    async () => {
      await this.getHud().waitHudReady();
    };
  }

  public getAliases(): string[] {
    return [this._player1Alias, this._player2Alias];
  }

  public getTournamentGameNum(): number {
    return this._tournamentGameNum;
  }

  /**
   * Display in chat the name of users who are about to compete
   * @param p1Alias
   * @param p2Alias
   */
  private announceNextTournament(p1Alias: string, p2Alias: string) {
    const ws = getWebSocket();
    if (ws) {
      const message: TypeMessage = {
        id: Date.now().toString(),
        picture: "https://via.placeholder.com/150/64748b/ffffff?text=User",
        authorId: "Tournament",
        recipientId: "",
        content: `${i18next.t(
          "message.announceTournament",
        )} ${p1Alias} ${i18next.t("message.and")} ${p2Alias}`,
        date: new Date().toISOString(),
        type: EnumMessageType.TOURNAMENT,
      };

      const websocketMessage: WebSocketType = {
        websockettype: EnumWebSocketType.CHAT,
        content: message,
      };

      ws.send(JSON.stringify(websocketMessage));
    }
  }
}

type TournamentGameResult = {
  player1Alias: string;
  player2Alias: string;
  player1Score: number;
  player2Score: number;
};

export class Tournament {
  private _content: HTMLElement;
  private _nbOfPlayers: number;
  private _nbOfRounds: number;
  private _playersAliases: Array<string>;
  private _tournamentGamesMap: Map<number, Array<TournamentGameResult>>;
  private _nextGame: boolean;
  private _winnerAlias: string | null;

  constructor(playerAliases: Array<string>, content: HTMLElement) {
    this._nbOfPlayers = playerAliases.length;
    if (this._nbOfPlayers % 2 != 0)
      throw Error("Need an even number of players.");

    this._content = content;
    this._nbOfRounds = Math.log2(this._nbOfPlayers);
    this._nextGame = false;
    this._playersAliases = playerAliases;
    this._winnerAlias = null;
    this._tournamentGamesMap = new Map();
    this._shufflePlayers();
    this.launch();
  }

  public getTournamentMap(): Map<number, Array<TournamentGameResult>> {
    return this._tournamentGamesMap;
  }

  public async gamesPerRound(currentRound: number) {
    let result = this._nbOfPlayers / Math.pow(2, currentRound);

    if (result < 1) throw Error("Invalid round entered.");

    return result;
  }

  private launch() {
    ft_Context.onUser(
      async (user: TypeUser) => {
        for (
          let actualRound = 1;
          actualRound <= this._nbOfRounds && this._nbOfPlayers > 1;
          actualRound++
        ) {
          await this._createRound(actualRound, user.id);
          this._updateData(actualRound);
        }
      },
      () => {},
    );
    if (this._nbOfPlayers == 1)
      console.log("Winner :", this._playersAliases.at(0));
  }

  // private _getNextGame(currentGame: number) {
  // 	/*
  // 	 * */
  // 	return (this._nbOfPlayers / 2) + Math.ceil(currentGame / 2);
  // }

  private _shufflePlayers(): void {
    let currentIndex: number = this._playersAliases.length;
    let randomIndex: number;

    while (currentIndex != 0) {
      randomIndex = Math.floor(Math.random() * currentIndex);
      currentIndex--;

      [this._playersAliases[currentIndex], this._playersAliases[randomIndex]] =
        [this._playersAliases[randomIndex], this._playersAliases[currentIndex]];
    }
  }
  private _sleep(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private async _waitForResult(game: TournamentGame) {
    let gameResult;

    do {
      await this._sleep(1000);
      gameResult = game.getResult();
    } while (!gameResult);

    return gameResult;
  }

  private async _waitForNextGameEvent() {
    do {
      await this._sleep(500);
    } while (!this._nextGame);

    return;
  }

  private async _createRound(roundNumber: number, userId: string) {
    /**
     * Creates round, initialize every game of a round.
     * Inserts every game to the Map
     */
    let arrayGame: Array<TournamentGameResult> = Array();
    for (
      let i = 0, tournamentGameNum = 0;
      i < this._nbOfPlayers;
      i += 2, tournamentGameNum++
    ) {
      this._nextGame = false;
      let gameId = await ft_api.game.createTournamentGame({
        player1Id: userId,
      });
      const game = new TournamentGame(
        this._playersAliases[i],
        this._playersAliases[i + 1],
        tournamentGameNum,
        gameId,
        EGameState.STARTMENU,
        EGameType.PVPTOURNAMENT,
        userId,
        1,
      );
      this._content.innerHTML = "";
      this._content.append(game.getCanvas());
      setGameInstance(game);
      let gameResult = await this._waitForResult(game);
      const result: TournamentGameResult = {
        player1Alias: this._playersAliases[i],
        player2Alias: this._playersAliases[i + 1],
        player1Score: gameResult.player1Score,
        player2Score: gameResult.player2Score,
      };
      console.log("Game result:");
      console.log(result);

      arrayGame.push(result);

      game.getHud().onNextGame(() => {
        this._nextGame = true;
        console.log("NEXT GAME");
      });
      if (roundNumber == this._nbOfRounds) this._endTournament(game, result);
      else await this._waitForNextGameEvent();
    }
    this._tournamentGamesMap.set(roundNumber, arrayGame);
  }

  private _endTournament(game: TournamentGame, result: TournamentGameResult) {
    this._winnerAlias =
      result.player1Score > result.player2Score
        ? result.player1Alias
        : result.player2Alias;
    game.getHud().detachNextGameButton();
    game
      .getHud()
      .displayInfo(
        "Tournament finished\nWinner: " +
          this._winnerAlias +
          "\nYou can now go back to the home page",
      );
  }

  private _updateData(actualRound: number): void {
    this._playersAliases = [];
    this._tournamentGamesMap.get(actualRound)?.forEach((result) => {
      this._playersAliases.push(
        result.player1Score > result.player2Score
          ? result.player1Alias
          : result.player2Alias,
      );
    });
    this._nbOfPlayers = this._playersAliases.length;
  }
}
