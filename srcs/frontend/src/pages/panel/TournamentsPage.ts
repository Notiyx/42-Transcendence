import i18next from '../../i18n';
import ft_Notification from '../../components/ft_notification';
import { switchPage } from '../../main';
import { LanguageSwitcher } from './LanguageSwitcher';

type TournamentView = 'selection' | 'nicknames';

export class TournamentsPage {
	private view: TournamentView = 'selection';
	private playerCount: 4 | 8 = 4;
	private appContainer: HTMLDivElement;
	private languageSwitcher: LanguageSwitcher;

	constructor(appContainer: HTMLDivElement) {
		this.appContainer = appContainer;
		this.languageSwitcher = new LanguageSwitcher(() => {
			this.render();
		});
	}

	private handleSelection(count: 4 | 8) {
		this.playerCount = count;
		this.view = 'nicknames';
		this.render();
	}

	private async handleConfirm(event: SubmitEvent) {
		event.preventDefault();
		const form = event.target as HTMLFormElement;
		const formData = new FormData(form);
		const nicknames = Array.from(formData.values()) as string[];

		if (nicknames.some(name => name.trim() === '')) {
			ft_Notification.alert(i18next.t('tournament.all_nicknames_required'), 'error');
			return;
		}

		const nickNameSame = nicknames.map(name => name.trim().toLowerCase());
		const uniqueNicknames = new Set(nickNameSame); //no duplicates
		if (uniqueNicknames.size !== nicknames.length) {
			ft_Notification.alert(i18next.t('tournament.duplicate_nicknames'), 'error');
			return;
		}

		try {
			// call instance tournament and pages with switchPage
			localStorage.setItem("setOfTournamentAliases", JSON.stringify(nickNameSame))
			switchPage("/pvp/tournament")
			// new Tournament(nickNameSame);
		} catch (error) {
			ft_Notification.alert(String(error), 'error');
		}
	}

	private renderSelectionView(): string {
		return `
            <div class="text-center space-y-8">
                <div class="mb-12">
                    <h2 class="text-3xl sm:text-4xl font-bold text-white mb-4 drop-shadow-[0_0_15px_rgba(147,51,234,0.8)]">${i18next.t('tournament.select_players')}</h2>
                    <div class="w-32 h-1 bg-gradient-to-r from-purple-500 to-violet-500 mx-auto rounded-full shadow-glow-purple"></div>
                </div>
                
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-2xl mx-auto">
                    <button data-count="4" class="group relative p-8 rounded-lg text-white font-bold bg-slate-800 border-2 border-purple-500/30 hover:border-purple-400 transition-all duration-300">
                        <span class="absolute -inset-1 rounded-lg bg-gradient-to-r from-purple-600 to-violet-400 opacity-0 blur-lg group-hover:opacity-75 transition-opacity duration-300"></span>
                        <div class="relative flex flex-col items-center space-y-4">
                            <div class="text-6xl sm:text-7xl font-black text-purple-400">4</div>
                            <div class="text-xl sm:text-2xl text-purple-300">${i18next.t('tournament.4_players')}</div>
                        </div>
                    </button>
                    
                    <button data-count="8" class="group relative p-8 rounded-lg text-white font-bold bg-slate-800 border-2 border-purple-500/30 hover:border-purple-400 transition-all duration-300">
                        <span class="absolute -inset-1 rounded-lg bg-gradient-to-r from-purple-600 to-violet-400 opacity-0 blur-lg group-hover:opacity-75 transition-opacity duration-300"></span>
                        <div class="relative flex flex-col items-center space-y-4">
                            <div class="text-6xl sm:text-7xl font-black text-purple-400">8</div>
                            <div class="text-xl sm:text-2xl text-purple-300">${i18next.t('tournament.8_players')}</div>
                        </div>
                    </button>
                </div>
                
                <div class="text-slate-400 text-sm mt-8 animate-pulse">
                    <span class="inline-block w-2 h-2 bg-purple-500 rounded-full mr-2 shadow-glow-purple"></span>
                    ${i18next.t('tournament.select_participants')}
                </div>
            </div>
        `;
	}

	private renderNicknamesView(): string {
		let inputsHTML = '';
		for (let i = 1; i <= this.playerCount; i++) {
			inputsHTML += `<input name="player${i}" type="text" required placeholder="${i18next.t('tournament.player')} ${i}" class="w-full bg-slate-900/50 border border-slate-700 px-3 py-3 text-slate-300 rounded-md focus:border-purple-500 focus:outline-none">`;
		}

		return `
            <div class="w-full max-w-md mx-auto">
                <h2 class="text-2xl sm:text-3xl font-bold text-white mb-8 text-center">${i18next.t('tournament.enter_nicknames')} (${this.playerCount})</h2>
                <form id="nicknames-form" class="space-y-4">
                    ${inputsHTML}
                    <div class="flex flex-col sm:flex-row gap-4 pt-4">
                        <button type="button" id="back-btn" class="group relative w-full p-3 rounded-lg text-white font-bold bg-slate-800 border-2 border-slate-600/50 hover:border-slate-500 transition-all duration-300">
                            <span class="absolute -inset-1 rounded-lg bg-gradient-to-r from-slate-600 to-slate-400 opacity-0 blur-lg group-hover:opacity-75 transition-opacity duration-300"></span>
                            <span class="relative text-slate-300">${i18next.t('tournament.back')}</span>
                        </button>
                        <button type="submit" class="group relative w-full p-3 rounded-lg text-white font-bold bg-slate-800 border-2 border-purple-500/50 hover:border-purple-400 transition-all duration-300">
                            <span class="absolute -inset-1 rounded-lg bg-gradient-to-r from-purple-600 to-violet-400 opacity-0 blur-lg group-hover:opacity-75 transition-opacity duration-300"></span>
                            <span class="relative text-purple-400">${i18next.t('tournament.confirm')}</span>
                        </button>
                    </div>
                </form>
            </div>
        `;
	}

	public render(): HTMLElement {
		this.appContainer.innerHTML = '';

		const page = document.createElement('div');
		page.className = "min-h-screen p-4 sm:p-8 font-mono text-slate-300 flex flex-col items-center justify-center";

		const header = document.createElement('header');
		header.className = "absolute top-4 sm:top-8 left-4 sm:left-8 right-4 sm:right-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4";
		header.innerHTML = `
            <h1 class="text-2xl sm:text-4xl font-bold text-white drop-shadow-[0_0_15px_rgba(147,51,234,0.8)]">${i18next.t('tournament.create_title')}</h1>
            <div class="flex items-center gap-4">
                <div id="language-switcher-container"></div>
                <button id="back-to-home" class="group relative px-4 py-2 text-sm rounded-lg text-white font-bold bg-slate-800 border-2 border-slate-500/30 hover:border-slate-400 transition-all duration-300">
                    <span class="absolute -inset-1 rounded-lg bg-gradient-to-r from-slate-600 to-slate-400 opacity-0 blur-lg group-hover:opacity-75 transition-opacity duration-300"></span>
                    <span class="relative text-slate-400">< ${i18next.t('action.back')}</span>
                </button>
            </div>
        `;
		page.appendChild(header);

		const languageSwitcherContainer = header.querySelector('#language-switcher-container');
		if (languageSwitcherContainer) {
			languageSwitcherContainer.appendChild(this.languageSwitcher.render());
		}

		const content = document.createElement('div');
		content.className = "w-full max-w-4xl mx-auto mt-16 sm:mt-0";

		if (this.view === 'selection') {
			content.innerHTML = this.renderSelectionView();
			content.querySelectorAll('button[data-count]').forEach(button => {
				button.addEventListener('click', () => {
					const count = Number(button.getAttribute('data-count')) as 4 | 8;
					this.handleSelection(count);
				});
			});
		} else {
			content.innerHTML = this.renderNicknamesView();
			content.querySelector('#back-btn')?.addEventListener('click', () => {
				this.view = 'selection';
				this.render();
			});
			content.querySelector('#nicknames-form')?.addEventListener('submit', (e) => this.handleConfirm(e as SubmitEvent));
		}

		page.appendChild(content);

		header.querySelector('#back-to-home')?.addEventListener('click', () => {
			switchPage('/');
		});

		this.appContainer.appendChild(page);
		return page;
	}
}
