import ft_Context from "../components/ft_context";
import ft_Notification from "../components/ft_notification";
import { switchPage } from "../main";
import i18next from "../i18n";

import { SettingsModal } from "../components/modals/SettingsModal";
import { MatchHistoryModal } from "../components/modals/MatchHistoryModal";

import { StatsPanel } from "./panel/StatsPanel";
import { GameLauncherPanel } from "./panel/GameLauncherPanel";
import { FriendsPanel } from "./panel/FriendsPanel";
import { LiveChatPanel } from "./panel/LiveChatPanel";
import { RecentMatchesPanel } from "./panel/RecentMatchesPanel";
import { LanguageSwitcher } from "./panel/LanguageSwitcher";
import type { TypeUser } from "../@types/ft_types.d";

class ft_UserDashboardPage {
  private appContainer: HTMLDivElement;
  private settingsModal: SettingsModal;
  private matchHistoryModal: MatchHistoryModal;
  private languageSwitcher: LanguageSwitcher;

  private statsPanel: StatsPanel;
  private gameLauncherPanel: GameLauncherPanel;
//   private searchPanel: SearchPanel = new SearchPanel;
  private friendsPanel: FriendsPanel;
  private recentMatchesPanel: RecentMatchesPanel | null = null;

  private user: TypeUser | null = null;

  constructor(appContainer: HTMLDivElement) {
    this.appContainer = appContainer;
    this.settingsModal = new SettingsModal();
    this.matchHistoryModal = new MatchHistoryModal();

    this.languageSwitcher = new LanguageSwitcher(() => {
      this.friendsPanel.refreshContacts();
      this.render();
    });

    this.statsPanel = new StatsPanel();
    this.gameLauncherPanel = new GameLauncherPanel();
    this.friendsPanel = new FriendsPanel(this.handleFriendAction.bind(this));

    LiveChatPanel.getInstance();

    // ft_Notification.instance.attach(this.appContainer);
    // ft_Notification.instance.hide();

    this.loadInitialData();
  }

  private async loadInitialData(): Promise<void> {
    try {
      ft_Context.onUser(
        (_response) => {
          this.user = _response;
          this.recentMatchesPanel = new RecentMatchesPanel(() => {
            this.matchHistoryModal.show();
          });
          this.render();
        },
        () => {
          ft_Notification.alert(
            i18next.t("error.getUser", "Cannot load user data")
          );
        }
      );
    } catch (error) {
      console.error("Failed to load initial data:", error);
      ft_Notification.alert(
        i18next.t("error.getUser", "Cannot load user data")
      );
      ft_Context.setLoggedOut();
    }
  }

  private handleFriendAction(action: string, friend: string) {
    ft_Notification.alert(
      i18next.t("message.friendAction", `${action} action for ${friend}`)
    );

    ft_Context.clearCache();

    setTimeout(() => {
      this.friendsPanel.refreshContacts();
    }, 500);
  }

  public render() {
	ft_Context.clearInviteRemote();
    if (!ft_Context.isLoggedIn()) {
      switchPage("/login");
      return;
    }

    const username =
      ft_Context.getUsername() || localStorage.getItem("login") || "Username";
    // const picture = 'https://via.placeholder.com/64';
    const picture = this.user?.picture || "https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp";

    this.appContainer.innerHTML = "";

    const page = document.createElement("div");
    page.className =
      "min-h-screen lg:h-screen w-full bg-slate-950 p-4 sm:p-6 lg:p-8 font-mono text-slate-300 overflow-y-auto lg:overflow-hidden relative";
    page.innerHTML = `
            <div class="absolute inset-0 z-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px]"></div>
            <div class="absolute left-1/4 top-1/4 z-0 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-cyan-900 to-transparent opacity-30 blur-3xl animate-aurora"></div>
            <div class="absolute right-1/4 bottom-1/4 z-0 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-fuchsia-900 to-transparent opacity-30 blur-3xl animate-aurora animation-delay-4000"></div>
        `;

    const container = document.createElement("div");
    container.className = "flex flex-col h-full";

    const header = document.createElement("header");
    header.className =
      "flex-shrink-0 flex flex-col sm:flex-row justify-between items-center mb-6 gap-4";
    header.innerHTML = `
            <div class="flex items-center gap-4">
                <div class="relative"><img id="profile-main-picture" src="${picture}" alt="Avatar" class="w-16 h-16 rounded-full border-2 border-slate-700"></div>
                <div><h1 id="profile-main-username" class="text-3xl font-bold text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]">${username}</h1></div>
            </div>
        `;

    const headerButtons = document.createElement("div");
    headerButtons.className = "flex items-center gap-4";

    headerButtons.appendChild(this.languageSwitcher.render());

    const settingsButton = document.createElement("button");
    settingsButton.id = "settings-btn";
    settingsButton.className =
      "p-3 rounded-lg bg-slate-800/50 backdrop-blur-sm border border-slate-700 text-white hover:border-cyan-400 transition-all";
    settingsButton.innerHTML = `<svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.096 2.572-1.065z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>`;
    headerButtons.appendChild(settingsButton);

	// headerButtons.appendChild(this.searchPanel.render());

    const logoutButton = document.createElement("button");
    logoutButton.id = "logout-btn";
    logoutButton.className =
      "p-3 rounded-lg bg-red-800/50 backdrop-blur-sm border border-red-700 text-white hover:border-red-400 transition-all";
    logoutButton.innerHTML = `<svg class="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>`;
    headerButtons.appendChild(logoutButton);

    header.appendChild(headerButtons);

    const mainContent = document.createElement("main");
    mainContent.className = "flex-grow flex flex-col lg:flex-row gap-6 min-h-0";

    const leftColumn = document.createElement("div");
    leftColumn.className = "flex flex-col gap-6 md:flex-1";

    const rightColumn = document.createElement("div");
    rightColumn.className = "flex flex-col gap-6 md:w-1/2 lg:w-2/5";

    const panelBaseClasses =
      "bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-4 sm:p-6 transition-all duration-300 hover:border-cyan-400 flex flex-col";

    const statsPanelContainer = document.createElement("div");
    statsPanelContainer.className = `${panelBaseClasses}`;
    statsPanelContainer.appendChild(this.statsPanel.render());

	// const searchPanelContainer = document.createElement('div');
	// searchPanelContainer.appendChild(this.searchPanel.render())

    const gameLauncherContainer = document.createElement("div");
    gameLauncherContainer.className = `${panelBaseClasses}`;
    gameLauncherContainer.appendChild(this.gameLauncherPanel.render());

    const friendsPanelContainer = document.createElement("div");
    friendsPanelContainer.className = `${panelBaseClasses} flex-grow`;
    friendsPanelContainer.appendChild(this.friendsPanel.render());

    if (this.recentMatchesPanel) {
      const recentMatchesContainer = document.createElement("div");
      recentMatchesContainer.className = `${panelBaseClasses} lg:max-h-[55vh]`;
      recentMatchesContainer.appendChild(this.recentMatchesPanel.render());
      leftColumn.appendChild(recentMatchesContainer);
    }

    leftColumn.appendChild(statsPanelContainer);
	// rightColumn.appendChild(searchPanelContainer);
    rightColumn.appendChild(gameLauncherContainer);
    rightColumn.appendChild(friendsPanelContainer);

    mainContent.appendChild(leftColumn);
    mainContent.appendChild(rightColumn);

    container.appendChild(header);
    container.appendChild(mainContent);
    page.appendChild(container);
    this.appContainer.appendChild(page);

    settingsButton.addEventListener("click", () => this.settingsModal.show());
    logoutButton.addEventListener("click", () => this.handleLogout());
  }

  private handleLogout(): void {
    localStorage.removeItem("login");
    localStorage.removeItem("authToken");
    localStorage.removeItem("token");
    ft_Context.setLoggedOut();
    LiveChatPanel.destroyInstance();
    switchPage("/");
  }
}

function ft_Profile(appContainer: HTMLDivElement) {
  const dashboardPage = new ft_UserDashboardPage(appContainer);
  dashboardPage.render();
  return dashboardPage;
}

export default ft_Profile;
