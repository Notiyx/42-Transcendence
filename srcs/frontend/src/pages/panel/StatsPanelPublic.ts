import ft_api from "../../components/ft_axios";
import ft_Context from "../../components/ft_context";
import ft_Notification from "../../components/ft_notification";
import i18next from "../../i18n";
import { switchPage } from "../../main";

function createStatRow(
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

class StatsPanelPublic {
  public render(): HTMLElement {
    const panel = document.createElement("div");
    panel.className = "flex flex-col gap-4 h-full";

    const trophyIcon = `<svg class="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>`;
    const rankIcon = `<svg class="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>`;
    const gamesIcon = `<svg class="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>`;
    const titleIcon = `<svg class="w-5 h-5 text-fuchsia-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-12v4m-2-2h4m5 4v4m-2-2h4M17 3l4 4M5 17l4 4M17 17l4-4M5 7l4-4" /></svg>`;
    const userId = localStorage.getItem("userSearch");
    if (!userId)
      return panel;
    ft_api.user.getByUsername(userId).then((response) => {
      ft_Context.onStatistics(response, (stats) => {
        panel.innerHTML = `
            <style>
                @keyframes shimmer {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(100%); }
                }
                .progress-bar {
                    position: relative;
                    overflow: hidden;
                    box-shadow: 0 0 8px rgba(34, 211, 238, 0.5), 0 0 12px rgba(217, 70, 239, 0.4);
                }
                .progress-bar::after {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.3) 50%, rgba(255,255,255,0) 100%);
                    animation: shimmer 2s infinite linear;
                }
            </style>
            <h3 class="text-lg font-bold text-white flex-shrink-0">${i18next.t(
          "stats.title",
          "Statistics"
        )}</h3>
            <div class="flex-grow flex flex-col justify-around gap-5">
                ${createStatRow(
          trophyIcon,
          i18next.t("stats.winRate"),
          "" + stats.rate + "%",
          stats.rate
        )}
                ${createStatRow(
          titleIcon,
          i18next.t("stats.wins"),
          "" + stats.win
        )}
				${createStatRow(rankIcon, i18next.t("stats.gamesPlayed"), "" + stats.total)}
				${createStatRow(gamesIcon, i18next.t("stats.score"), "" + stats.score)}
            </div>
        `;
      });
    }).catch(() => {
        ft_Notification.alert("error.gameHistory", "error");
    })

    return panel;
  }
}

export { StatsPanelPublic };
