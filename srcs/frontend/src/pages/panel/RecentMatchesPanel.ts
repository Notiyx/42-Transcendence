import i18next from '../../i18n';
import type { TypeGame } from '../../@types/ft_types.d';
import ft_Context from '../../components/ft_context';
import ft_api from '../../components/ft_axios';

function createMatchRow(match: TypeGame, currentUserId: string): string {
    const isPlayer1 = String(match.player1Id) === String(currentUserId);
    const userScore = isPlayer1 ? match.score1 : match.score2;
    const opponentScore = isPlayer1 ? match.score2 : match.score1;
    const opponentName = isPlayer1 ? match.player2Name : match.player1Name;
    const isWin = String(match.winnerId) === String(currentUserId);
    
    const borderColor = isWin ? 'border-cyan-400/50' : 'border-red-500/50';
    const textColor = isWin ? 'text-cyan-300' : 'text-red-400';
    const resultText = isWin ? i18next.t('matches.win', 'Win') : i18next.t('matches.loss', 'Loss');

    return `
        <div class="flex items-center justify-between gap-4 p-3 bg-slate-900/50 rounded-lg border-l-4 ${borderColor} transition-all hover:bg-slate-700/50">
            <div class="flex items-center gap-3 overflow-hidden">
                <div class="overflow-hidden">
                    <p class="font-bold text-white truncate">${i18next.t('matches.vs', 'vs')} ${opponentName}</p>
                    <p class="text-sm ${textColor}">${resultText}</p>
                </div>
            </div>

            <div class="flex-shrink-0 font-bold text-white text-lg font-mono">
                <span>${userScore}</span>
                <span class="text-slate-500 mx-1">-</span>
                <span>${opponentScore}</span>
            </div>

        </div>
    `;
}

class RecentMatchesPanel {
    private onExpand: () => void;
    private currentUserId: string = '';
    private matches: TypeGame[] = [];
    private isLoading: boolean = true;
    private panelElement: HTMLElement | null = null;
    private wins: number = 0;
    private losses: number = 0;

    constructor(onExpand: () => void, currentUserId: string = 'current-user-id') {
        this.onExpand = onExpand;
        this.currentUserId = currentUserId;
        this.loadUserMatches();
    }

    private loadUserMatches(): void {
        this.isLoading = true;
        ft_Context.onCurrentUser(
            (user) => {
                this.currentUserId = user.id;
                ft_api.game.getGameHistory(user.id)
                    .then((history: TypeGame[]) => {
                        this.matches = history;
                        this.wins = history.filter(match => String(match.winnerId) === String(user.id)).length;
                        this.losses = history.length - this.wins;
                        this.isLoading = false;
                        this.updatePanel();
                    })
                    .catch((error) => {
                        console.error('Error loading game history from API:', error);
                        this.matches = [];
                        this.isLoading = false;
                        this.updatePanel();
                    });
            },
            () => {
                console.error('Error loading user data');
                this.matches = [];
                this.isLoading = false;
                this.updatePanel();
            }
        );
    }

    public refreshMatches(): void {
        this.loadUserMatches();
    }

    private updatePanel(): void {
        if (this.panelElement) {
            const summaryDiv = this.panelElement.querySelector('.summary-section');
            const contentDiv = this.panelElement.querySelector('.space-y-3');
            if (summaryDiv) {
                summaryDiv.innerHTML = this.getSummaryHTML();
            }
            if (contentDiv) {
                contentDiv.innerHTML = this.getContentHTML();
            }
        }
    }

    private getSummaryHTML(): string {
        if (this.isLoading) {
            return `
                <div class="mb-4 p-4 bg-gradient-to-r from-pink-500/10 to-rose-500/10 rounded-lg border border-pink-500/20 shadow-lg">
                    <div class="text-center">
                        <h4 class="text-pink-300 font-bold text-sm mb-2 drop-shadow-sm">${i18next.t('matches.summary', 'Summary')}</h4>
                        <div class="flex justify-center gap-6">
                            <div class="text-center">
                                <div class="text-xl font-bold text-cyan-300 drop-shadow-lg glow-cyan">-</div>
                                <div class="text-xs text-pink-200">${i18next.t('matches.wins', 'Wins')}</div>
                            </div>
                            <div class="text-center">
                                <div class="text-xl font-bold text-red-300 drop-shadow-lg glow-red">-</div>
                                <div class="text-xs text-pink-200">${i18next.t('matches.losses', 'Losses')}</div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        const hasMoreWins = this.wins > this.losses;
        const hasMoreLosses = this.losses > this.wins;
        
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
            <div class="mb-4 p-4 bg-gradient-to-r ${bgGradient} rounded-lg border ${borderColor} shadow-lg ${glowClass}">
                <div class="text-center">
                    <h4 class="${titleColor} font-bold text-sm mb-2 drop-shadow-sm">${i18next.t('matches.summary', 'Summary')}</h4>
                    <div class="flex justify-center gap-6">
                        <div class="text-center">
                            <div class="text-xl font-bold text-cyan-300 drop-shadow-lg glow-cyan">${this.wins}</div>
                            <div class="text-xs ${titleColor.replace('300', '200')}">${i18next.t('matches.wins', 'Wins')}</div>
                        </div>
                        <div class="text-center">
                            <div class="text-xl font-bold text-red-300 drop-shadow-lg glow-red">${this.losses}</div>
                            <div class="text-xs ${titleColor.replace('300', '200')}">${i18next.t('matches.losses', 'Losses')}</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    private getContentHTML(): string {
        if (this.isLoading) {
            return `
                <div class="flex flex-col items-center justify-center py-12 text-center">
                    <div class="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-cyan-400 border-r-transparent align-[-0.125em] text-cyan-400 motion-reduce:animate-[spin_1.5s_linear_infinite] mb-4">
                        <span class="!absolute !-m-px !h-px !w-px !overflow-hidden !whitespace-nowrap !border-0 !p-0 ![clip:rect(0,0,0,0)]">Loading...</span>
                    </div>
                    <p class="text-slate-400 text-sm">${i18next.t('matches.loading', 'Chargement des matchs...')}</p>
                </div>
            `;
        }

        const sortedMatches = [...this.matches].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        
        if (sortedMatches.length === 0) {
            return `
                <div class="flex flex-col items-center justify-center py-12 text-center">
                    <div class="text-4xl mb-4 opacity-30">🎮</div>
                    <p class="text-slate-400 text-sm">${i18next.t('matches.no_recent', 'Aucun match récent')}</p>
                </div>
            `;
        }

        return sortedMatches.slice(0, 10).map(match => createMatchRow(match, this.currentUserId)).join('');
    }

    public render(): HTMLElement {
        const panel = document.createElement('div');
        panel.className = "flex flex-col h-full";
        this.panelElement = panel;

        panel.innerHTML = `
            <div class="flex justify-between items-center mb-4 flex-shrink-0">
                <h3 class="text-lg font-bold text-white">${i18next.t('matches.recent', 'Recent Matches')}</h3>
                <button id="expand-matches-btn" class="text-sm text-cyan-400 hover:underline">
                    ${i18next.t('matches.view_all', 'View All')}
                </button>
            </div>
            <div class="summary-section">
                ${this.getSummaryHTML()}
            </div>
            <div class="space-y-3 overflow-y-auto pr-2 flex-grow min-h-0">
                ${this.getContentHTML()}
            </div>
        `;

        panel.querySelector('#expand-matches-btn')?.addEventListener('click', this.onExpand);
        return panel;
    }
}

export { RecentMatchesPanel };