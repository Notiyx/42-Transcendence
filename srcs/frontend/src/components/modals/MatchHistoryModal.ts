import ft_Notification from "../ft_notification";
import type { TypeGame, TypeUser } from "../../@types/ft_types.d";
import ft_Context from "../ft_context";
import ft_api from "../ft_axios";
import i18next from "../../i18n";

function createModalMatchRow(game: TypeGame, currentUserId: string): string {
    const isCurrentUserPlayer1 = String(game.player1Id) === String(currentUserId);
    const opponentName = isCurrentUserPlayer1 ? game.player2Name : game.player1Name;
    const userScore = isCurrentUserPlayer1 ? game.score1 : game.score2;
    const opponentScore = isCurrentUserPlayer1 ? game.score2 : game.score1;
    const isWin = String(game.winnerId) === String(currentUserId);
    const formattedDate = game.date.replace('T', ' ').replace('Z', '').split('.')[0];
    const borderColor = isWin ? 'border-cyan-400/50' : 'border-red-500/50';
    const textColor = isWin ? 'text-cyan-300' : 'text-red-400';
    const resultText = isWin ? i18next.t('matches.win') : i18next.t('matches.loss');

    return `
        <div class="flex items-center justify-between gap-4 p-3 bg-slate-900/50 rounded-lg border-l-4 ${borderColor}">
            <div class="flex items-center gap-3 overflow-hidden">
                <div class="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center flex-shrink-0">
                    <span class="text-white font-bold">${opponentName.charAt(0).toUpperCase()}</span>
                </div>
                <div class="overflow-hidden">
                    <p class="font-bold text-white truncate">vs ${opponentName}</p>
                    <p class="text-sm ${textColor}">${resultText}</p>
                    <p class="text-xs text-slate-500 mt-1">${formattedDate}</p>
                </div>
            </div>
            <div class="flex-shrink-0 font-bold text-white text-xl font-mono">
                <span>${userScore}</span>
                <span class="text-slate-500 mx-1">-</span>
                <span>${opponentScore}</span>
            </div>
        </div>
    `;
}

class MatchHistoryModal {
    private modalElement: HTMLDivElement | null = null;

    private getSummary(gameHistory: TypeGame[], currentUserId: string): string {
        const wins = gameHistory.filter(match => String(match.winnerId) === String(currentUserId)).length;
        const losses = gameHistory.length - wins;
        
        const hasMoreWins = wins > losses;
        const hasMoreLosses = losses > wins;
        
        let bgGradient, borderColor, glowClass, titleColor;
        
        if (hasMoreWins) {
            bgGradient = "from-cyan-500/10 to-blue-500/10";
            borderColor = "border-cyan-500/20";
            glowClass = "glow-cyan";
            titleColor = "text-cyan-300";
        } else if (hasMoreLosses) {
            bgGradient = "from-pink-500/10 to-rose-500/10";
            borderColor = "border-pink-500/20";
            glowClass = "glow-pink";
            titleColor = "text-pink-300";
        } else {
            bgGradient = "from-purple-500/10 to-indigo-500/10";
            borderColor = "border-purple-500/20";
            glowClass = "glow-purple";
            titleColor = "text-purple-300";
        }

        return `
            <div class="mb-4 p-3 sm:p-4 bg-gradient-to-r ${bgGradient} rounded-lg border ${borderColor} shadow-lg ${glowClass}">
                <div class="text-center">
                    <h4 class="${titleColor} font-bold text-sm mb-2 drop-shadow-sm">${i18next.t('matches.summary', 'Summary')}</h4>
                    <div class="flex justify-center gap-4 sm:gap-6">
                        <div class="text-center">
                            <div class="text-lg sm:text-xl font-bold text-cyan-300 drop-shadow-lg glow-cyan">${wins}</div>
                            <div class="text-xs ${titleColor.replace('300', '200')}">${i18next.t('matches.wins', 'Wins')}</div>
                        </div>
                        <div class="text-center">
                            <div class="text-lg sm:text-xl font-bold text-red-300 drop-shadow-lg glow-red">${losses}</div>
                            <div class="text-xs ${titleColor.replace('300', '200')}">${i18next.t('matches.losses', 'Losses')}</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
  
    public show(gameHistory?: TypeGame[]) {
        if (this.modalElement) return;

        if (!gameHistory) {
            ft_Context.onUser(
                (user: TypeUser) => {
                    ft_api.game.getGameHistory(user.id)
                        .then((history: TypeGame[]) => {
                            this.displayModal(history, user.id);
                        })
                        .catch(() => {
                            console.error("Error loading game history");
                            ft_Notification.alert(i18next.t("error.loadMatchHistory"), 'error');
                            this.displayModal([], user.id);
                        });
                },
                () => {
                    ft_Notification.alert(i18next.t("error.loadUserData"), 'error');
                    this.displayModal([], '');
                }
            );
        } else {
            ft_Context.onUser(
                (user: TypeUser) => {
                    this.displayModal(gameHistory, user.id);
                },
                () => {
                    ft_Notification.alert(i18next.t("error.loadUserData"), 'error');
                    this.displayModal(gameHistory, '');
                }
            );
        }
    }

    private displayModal(gameHistory: TypeGame[], currentUserId: string = ''): void {
        this.modalElement = document.createElement('div');
        this.modalElement.className = 'fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center font-mono z-50 animate-component';
        this.modalElement.style.animationName = 'fade-in-up';

        const sortedMatches = [...gameHistory].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        this.modalElement.innerHTML = `
            <div class="bg-slate-800/90 border border-slate-700 p-4 sm:p-6 rounded-2xl shadow-2xl w-full max-w-2xl h-[85vh] flex flex-col">
                <header class="flex items-center justify-between pb-4 mb-4 border-b border-slate-700 flex-shrink-0">
                    <h2 class="text-xl sm:text-2xl font-bold text-white">${i18next.t('matches.title')}</h2>
                    <button id="close-history-modal-btn" class="p-1 rounded-full text-slate-500 hover:text-white hover:bg-slate-700 transition-colors">
                        <svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </header>
                ${gameHistory.length > 0 ? this.getSummary(gameHistory, currentUserId) : ''}
                <div class="space-y-3 overflow-y-auto pr-2 flex-grow min-h-0">
                    ${sortedMatches.length === 0 ? `
                        <div class="text-center py-12">
                            <div class="text-6xl mb-4 opacity-30">🎮</div>
                            <p class="text-slate-400 text-lg">${i18next.t('matches.no_matches')}</p>
                        </div>
                    ` : sortedMatches.map(game => createModalMatchRow(game, currentUserId)).join('')}
                </div>
            </div>
        `;

        document.body.appendChild(this.modalElement);
        this.modalElement.querySelector('#close-history-modal-btn')?.addEventListener('click', () => this.hide());
    }

    public hide() {
        if (!this.modalElement) return;
        this.modalElement.style.animationName = 'fade-out-down';
        this.modalElement.addEventListener('animationend', () => {
            this.modalElement?.remove();
            this.modalElement = null;
        }, { once: true });
    }
}

export { MatchHistoryModal };