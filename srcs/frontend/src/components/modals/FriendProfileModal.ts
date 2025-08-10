import type { TypeUser } from "../../@types/ft_types";
import i18next from "../../i18n";
import ft_Context from "../ft_context";

class FriendProfileModal {
  private modalElement: HTMLDivElement | null = null;

  private handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      this.hide();
    }
  }

  public show(friendId: string) {
    ft_Context.onUserId(
      friendId,
      (user) => {
        this.displayModal(user);
      },
      () => {
        console.error("=> failed to get friend");
      }
    );
  }

  public displayModal(user: TypeUser) {
    // this.modalElement.innerHTML = `
    //   <div class="relative bg-slate-800 p-8 rounded-lg shadow-lg border border-cyan-500/20 w-full max-w-sm text-center">
    //     <h2 class="text-2xl font-bold text-white mb-4">${i18next.t("modal.qr.title")}</h2>
    //     <p class="text-slate-400 mb-6">${i18next.t("modal.qr.subtitle")}</p>
    //     <img src="${qrCodeDataUrl}" alt="2FA QR Code" class="mx-auto border-4 border-white rounded-lg">
    //     <button id="close-qr-modal-btn" class="mt-8 w-full p-3 rounded-lg bg-cyan-500/80 hover:bg-cyan-400 text-slate-900 font-bold">${i18next.t("action.done")}</button>
    //   </div>
    // `;

    // const stats = ft_Context.calculateStats(user);
    ft_Context.onStatistics(user, (stats) => {
      this.modalElement = document.createElement("div");
      this.modalElement.className =
        "fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center font-mono z-[60]";

      // const winRate = stats.total == 0 ? 100 : stats.win / stats.total;
      const trophyIcon = `<svg class="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>`;
      const rankIcon = `<svg class="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>`;
      const gamesIcon = `<svg class="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>`;
      const titleIcon = `<svg class="w-5 h-5 text-fuchsia-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-12v4m-2-2h4m5 4v4m-2-2h4M17 3l4 4M5 17l4 4M17 17l4-4M5 7l4-4" /></svg>`;
      this.modalElement.innerHTML = `
      <div class="relative bg-slate-800 p-8 rounded-lg shadow-lg border border-cyan-500/20 w-full max-w-sm">
        <button id="close-friend-profile-modal-btn" class="absolute top-3 right-3 text-slate-500 hover:text-white">&times;</button>
            <h2 class="text-2xl font-bold text-white flex-shrink-0 pb-8">${
              user.username
            }</h2>
            <div class="flex-grow flex flex-col justify-around gap-5">
                ${this.createStatRow(
                  trophyIcon,
                  i18next.t("stats.winRate"),
                  "" + stats.rate + "%",
                  stats.rate
                )}
                ${this.createStatRow(
                  titleIcon,
                  i18next.t("stats.wins"),
                  "" + stats.win
                )}
				${this.createStatRow(
          rankIcon,
          i18next.t("stats.gamesPlayed"),
          "" + stats.total
        )}
				${this.createStatRow(gamesIcon, i18next.t("stats.score"), "" + stats.score)}
            </div>
			</div>
        `;

      document.body.appendChild(this.modalElement);

      document
        .getElementById("close-friend-profile-modal-btn")
        ?.addEventListener("click", () => this.hide());
      document.addEventListener("keydown", this.handleKeyDown.bind(this), {
        once: true,
      });
    });
  }

  public hide() {
    this.modalElement?.remove();
    this.modalElement = null;
  }

  private createStatRow(
    icon: string,
    label: string,
    value: string,
    percentage?: number
  ): string {
    const progressBarHTML =
      percentage !== undefined
        ? `
            <div class="w-full bg-slate-700/50 rounded-full h-2 overflow-hidden mt-1">
                <div 
                    class="progress-bar h-2 rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-500" 
                    style="width: ${percentage}%; transition: width 0.8s ease-in-out;"
                ></div>
            </div>
        `
        : "";
    return `
        <div>
            <div class="flex justify-between items-center">
                <div class="flex items-center gap-3">
                    ${icon}
                    <span class="text-sm text-slate-300">${label}</span>
                </div>
                <span class="font-bold text-white text-base">${value}</span>
            </div>
            ${progressBarHTML}
        </div>
    `;
  }
}

export { FriendProfileModal };
