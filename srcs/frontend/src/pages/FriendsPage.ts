import ft_Context from "../components/ft_context";
import ft_api from "../components/ft_axios";
import ft_Notification from "../components/ft_notification";
import i18next from "../i18n";
import { switchPage } from "../main";
import { LanguageSwitcher } from "./panel/LanguageSwitcher";
import {
  EnumContactRelation,
  EnumFriendRequestStatus,
  type TypeContact,
  type TypeFriendRequest,
  type TypeUser,
} from "../@types/ft_types.d";
import { LiveChatPanel } from "./panel/LiveChatPanel";

type FriendsView = "friends" | "sent" | "received";

export class FriendsPage {
  private appContainer: HTMLDivElement;
  private currentView: FriendsView = "friends";
  private friends: TypeContact[] = [];
  private sentRequests: TypeFriendRequest[] = [];
  private receivedRequests: TypeFriendRequest[] = [];
  private currentUser: TypeUser | null = null;
  private languageSwitcher: LanguageSwitcher;
  private isRendering: boolean = false;

  constructor(appContainer: HTMLDivElement) {
    this.appContainer = appContainer;
    this.languageSwitcher = new LanguageSwitcher(() => {
      this.loadFriendsData();
    });
    this.loadFriendsData();

    LiveChatPanel.getInstance();
  }

  private async loadFriendsData() {
    if (!ft_Context.isLoggedIn()) {
      switchPage("/login");
      return;
    }

    ft_Context.clearCache();

    try {
      ft_Context.onUser(
        (user: TypeUser) => {
          this.currentUser = user;
          this.loadContacts();
          this.loadFriendRequests();
        },
        () => {
          ft_Notification.alert("error.getUser", "error");
          ft_Context.setLoggedOut();
        },
      );
    } catch (error) {
      ft_Notification.alert("error.getFriend", "error");
    }
  }

  private loadContacts() {
    if (!this.currentUser) return;

    this.friends = [];
    ft_Context.onEachContact(
      this.currentUser.id,
      (contact: TypeContact) => {
        if (
          contact.status === EnumContactRelation.FRIEND ||
          contact.status === EnumContactRelation.BLOCKED
        ) {
          this.friends.push(contact);
          this.updateContent();
        }
      },
      () => {
        ft_Notification.alert("error.getFriend", "error");
      },
    );
  }

  private loadFriendRequests() {
    if (!this.currentUser) return;

    ft_api.friendRequest
      .get(this.currentUser.id)
      .then((requests) => {
        this.sentRequests = requests.filter(
          (req) => req.status === EnumFriendRequestStatus.ONGOING,
        );
        this.receivedRequests = requests.filter(
          (req) => req.status === EnumFriendRequestStatus.INCOMING,
        );
        this.updateContent();
      })
      .catch(() => {
        ft_Notification.alert("error.getRequest", "error");
      });
  }

  private async handleAction(action: string, id: string) {
    if (!this.currentUser) return;

    const button = document.querySelector(
      `button[data-action="${action}"][data-id="${id}"]`,
    ) as HTMLButtonElement;
    if (button) {
      const originalText = button.textContent;
      button.disabled = true;
      button.textContent = i18next.t("action.loading");

      setTimeout(() => {
        if (button) {
          button.disabled = false;
          button.textContent = originalText || "";
        }
      }, 2000);
    }

    try {
      switch (action) {
        case "block":
          await this.blockFriend(id);
          break;
        case "unblock":
          await this.unblockFriend(id);
          break;
        case "remove":
          await this.removeFriend(id);
          break;
        case "accept":
          await this.acceptFriendRequest(id);
          break;
        case "ignore":
          await this.ignoreFriendRequest(id);
          break;
        case "cancel":
          await this.cancelFriendRequest(id);
          break;
      }
    } catch (error) {
      ft_Notification.alert("error.status", "error");
      if (button) {
        button.disabled = false;
        button.textContent = button.textContent || "";
      }
    }
  }

  private async blockFriend(friendId: string) {
    const contact = this.friends.find((f) => f.friendId === friendId);
    if (!contact) return;

    await ft_api.friend.update({
      userId: contact.id,
      friendId: contact.friendId,
      status: EnumContactRelation.BLOCKED,
      chatList: contact.chatList,
    });

    ft_Notification.alert("message.contentBlocked", "info");
    ft_Context.clearCache();
    this.isRendering = false;
    this.loadContacts();
    setTimeout(() => this.forceUpdateContent(), 100);

    window.dispatchEvent(new CustomEvent("friendListUpdated"));
    window.dispatchEvent(new CustomEvent("chatUpdated"));
  }

  private async unblockFriend(friendId: string) {
    const contact = this.friends.find((f) => f.friendId === friendId);
    if (!contact) return;

    await ft_api.friend.update({
      userId: contact.id,
      friendId: contact.friendId,
      status: EnumContactRelation.FRIEND,
      chatList: contact.chatList,
    });

    ft_Notification.alert("action.unblock", "success");
    ft_Context.clearCache();
    this.isRendering = false;
    this.loadContacts();
    setTimeout(() => this.forceUpdateContent(), 100);

    window.dispatchEvent(new CustomEvent("friendListUpdated"));
    window.dispatchEvent(new CustomEvent("chatUpdated"));
  }

  private async removeFriend(friendId: string) {
    const contact = this.friends.find((f) => f.friendId === friendId);
    if (!contact) return;

    await ft_api.friend.delete(contact.id, contact.friendId);
    ft_Notification.alert("message.friendDeleted", "success");
    ft_Context.clearCache();
    this.isRendering = false;
    this.loadContacts();
    setTimeout(() => this.forceUpdateContent(), 100);

    window.dispatchEvent(new CustomEvent("friendListUpdated"));
    window.dispatchEvent(new CustomEvent("chatUpdated"));
  }

  private async acceptFriendRequest(fromId: string) {
    if (!this.currentUser) return;

    ft_Context.onAcceptFriend(
      this.currentUser.id,
      fromId,
      () => {
        ft_Notification.alert("request.accepted", "success");
        ft_Context.clearCache();

        setTimeout(() => {
          this.receivedRequests = this.receivedRequests.filter(
            (req) => req.fromId !== fromId,
          );

          this.loadContacts();
          this.loadFriendRequests();

          setTimeout(() => {
            this.forceUpdateContent();
          }, 300);

          window.dispatchEvent(new CustomEvent("friendListUpdated"));
        }, 800);
      },
      () => {
        ft_Notification.alert("error.acceptFriend", "error");
        setTimeout(() => {
          this.loadFriendRequests();
        }, 500);
      },
    );
  }

  private async ignoreFriendRequest(fromId: string) {
    if (!this.currentUser) return;

    try {
      await ft_api.friendRequest.delete(fromId, this.currentUser.id);
      ft_Notification.alert("request.cancelled", "success");
      ft_Context.clearCache();

      this.receivedRequests = this.receivedRequests.filter(
        (req) => req.fromId !== fromId,
      );

      this.loadFriendRequests();
      setTimeout(() => this.forceUpdateContent(), 100);

      window.dispatchEvent(new CustomEvent("friendListUpdated"));
    } catch (error) {
      ft_Notification.alert("error.status", "error");
      this.loadFriendRequests();
    }
  }

  private async cancelFriendRequest(toId: string) {
    if (!this.currentUser) return;

    try {
      await ft_api.friendRequest.delete(this.currentUser.id, toId);
      ft_Notification.alert("request.cancelled", "success");
      ft_Context.clearCache();

      this.sentRequests = this.sentRequests.filter((req) => req.toId !== toId);

      this.isRendering = false;
      this.forceUpdateContent();

      this.loadFriendRequests();
      setTimeout(() => this.forceUpdateContent(), 100);

      window.dispatchEvent(new CustomEvent("friendListUpdated"));
    } catch (error) {
      ft_Notification.alert("error.status", "error");
      this.loadFriendRequests();
    }
  }

  private closeAddFriendModal() {
    const modal = document.getElementById("add-friend-modal");
    if (modal) {
      modal.classList.add("hidden");
      modal.classList.remove("flex");
    }
  }

  private async sendFriendRequest() {
    const input = document.getElementById(
      "friend-username-input",
    ) as HTMLInputElement;
    if (!input || !input.value.trim()) {
      ft_Notification.alert("friends.errors.usernameRequired", "warning");
      return;
    }

    try {
      const username = input.value.trim();

      const targetUser = await ft_api.user.getByUsername(username);

      if (!this.currentUser?.id) {
        ft_Notification.alert("error.getUser", "error");
        return;
      }

      let alreadyHasRequest: boolean = false;
      await ft_api.friendRequest
        .get(this.currentUser!.id)
        .then((request) => {
          request.forEach((value) => {
            if (
              (value.fromId === this.currentUser!.id &&
                value.toId === targetUser.id) ||
              (value.fromId === targetUser.id &&
                value.toId === this.currentUser?.id)
            ) {
              alreadyHasRequest = true;
            }
          });
        })
        .catch(() => {
          console.error("=> no friend request");
        });

      if (alreadyHasRequest) {
        ft_Notification.alert("error.sendRequest", "error");
        return;
      }

      await ft_api.friendRequest.send(this.currentUser.id, targetUser.id);

      ft_Notification.alert("request.sent", "success");
      ft_Context.clearCache();
      input.value = "";
      this.isRendering = false;
      this.loadFriendRequests();
      setTimeout(() => this.forceUpdateContent(), 100);
      this.closeAddFriendModal();
    } catch (error: any) {
      console.error("Error sending friend request:", error);
      if (error?.response?.status === 400 || error?.response?.status === 404) {
        ft_Notification.alert("friends.errors.userNotFound", "error");
      } else if (error?.response?.status === 409) {
        ft_Notification.alert("friends.errors.alreadyFriends", "error");
      } else {
        ft_Notification.alert("friends.errors.requestFailed", "error");
      }
      this.closeAddFriendModal();
    }
  }

  private renderFriendsList(): string {
    if (this.friends.length === 0) {
      return `<p class="text-slate-500 text-center py-8">${i18next.t(
        "friends.noFriends",
        "No friends yet",
      )}</p>`;
    }

    return '<div id="friends-container" class="space-y-4"></div>';
  }

  private renderSentRequests(): string {
    if (this.sentRequests.length === 0) {
      return `<p class="text-slate-500 text-center py-8">${i18next.t(
        "request.send",
        "No sent requests",
      )}</p>`;
    }

    return '<div id="sent-container" class="space-y-4"></div>';
  }

  private renderReceivedRequests(): string {
    if (this.receivedRequests.length === 0) {
      return `<p class="text-slate-500 text-center py-8">${i18next.t(
        "request.receive",
        "No received requests",
      )}</p>`;
    }

    return '<div id="received-container" class="space-y-4"></div>';
  }

  private forceUpdateContent() {
    this.isRendering = false;
    this.updateContent();
  }

  private async updateContent() {
    const contentContainer =
      document.querySelector<HTMLElement>("#friends-content");
    if (!contentContainer || this.isRendering) return;

    this.isRendering = true;

    if (this.currentView === "friends") {
      contentContainer.innerHTML = this.renderFriendsList();
      const container = document.getElementById("friends-container");
      if (container) {
        const friendsPromises = this.friends.map((contact) => {
          let currentFriendId =
            contact.id === this.currentUser!.id ? contact.friendId : contact.id;

          return new Promise<string>((resolve) => {
            ft_Context.onUserId(
              currentFriendId,
              (friend) => {
                const isBlocked =
                  contact.status === EnumContactRelation.BLOCKED;
                const statusColor =
                  friend.status === 0
                    ? "border-green-400"
                    : friend.status === 1
                      ? "border-yellow-400"
                      : "border-slate-600";

                resolve(`
                  <div class="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg hover:bg-slate-700/50 transition-colors">
                    <div class="flex items-center gap-4">
                      <img src="${
                        friend.picture
                      }" class="object-cover w-12 h-12 rounded-full border-2 ${statusColor}" alt="${
                        friend.username
                      }">
                      <div>
                        <span class="font-bold text-white">${
                          friend.username
                        }</span>

                      </div>
                    </div>
                    <div class="flex gap-2">
                      <button data-action="${
                        isBlocked ? "unblock" : "block"
                      }" data-id="${friend.id}" 
                        class="px-3 py-2 text-sm rounded-md transition-colors ${
                          isBlocked
                            ? "bg-yellow-500/80 hover:bg-yellow-500 text-slate-900"
                            : "bg-slate-700 hover:bg-slate-600 text-slate-300"
                        }">
                        ${
                          isBlocked
                            ? i18next.t("action.unblock", "Unblock")
                            : i18next.t("action.block", "Block")
                        }
                      </button>
                      <button data-action="remove" data-id="${friend.id}" 
                        class="px-3 py-2 text-sm rounded-md bg-red-500/80 hover:bg-red-500 text-slate-900 transition-colors">
                        ${i18next.t("action.delete", "Remove")}
                      </button>
                    </div>
                  </div>
                `);
              },
              () => {
                resolve("");
              },
            );
          });
        });

        Promise.all(friendsPromises)
          .then((friendsHTML) => {
            const validFriends = friendsHTML.filter((html) => html !== "");
            container.innerHTML = validFriends.join("");
            this.isRendering = false;
          })
          .catch(() => {
            console.error("Error rendering friends");
            this.isRendering = false;
          });
      } else {
        this.isRendering = false;
      }
    } else if (this.currentView === "received") {
      contentContainer.innerHTML = this.renderReceivedRequests();
      const container = document.getElementById("received-container");
      if (container && this.receivedRequests.length > 0) {
        const requestsPromises = this.receivedRequests.map((req) => {
          return new Promise<string>((resolve) => {
            ft_Context.onUserId(
              req.fromId,
              (user) => {
                resolve(`
                  <div class="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg hover:bg-slate-700/50 transition-colors">
                    <div class="flex items-center gap-4">
                      <img src="${
                        user.picture
                      }" class="object-cover w-12 h-12 rounded-full" alt="${
                        user.username
                      }">
                      <span class="font-bold text-white">${user.username}</span>
                    </div>
                    <div class="flex gap-2">
                      <button data-action="accept" data-id="${req.fromId}" 
                        class="px-3 py-2 text-sm rounded-md bg-green-500/80 hover:bg-green-500 text-slate-900 transition-colors">
                        ${i18next.t("action.accept", "Accept")}
                      </button>
                      <button data-action="ignore" data-id="${req.fromId}" 
                        class="px-3 py-2 text-sm rounded-md bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors">
                        ${i18next.t("action.cancel", "Ignore")}
                      </button>
                    </div>
                  </div>
                `);
              },
              () => {
                resolve("");
              },
            );
          });
        });

        Promise.all(requestsPromises)
          .then((requestsHTML) => {
            const validRequests = requestsHTML.filter((html) => html !== "");
            if (container) {
              container.innerHTML = validRequests.join("");
            }
            this.isRendering = false;
          })
          .catch(() => {
            console.error("Error rendering received requests");
            this.isRendering = false;
          });
      } else {
        this.isRendering = false;
      }
    } else {
      contentContainer.innerHTML = this.renderSentRequests();
      const container = document.getElementById("sent-container");
      if (container) {
        const requestsPromises = this.sentRequests.map((req) => {
          return new Promise<string>((resolve) => {
            ft_Context.onUserId(
              req.toId,
              (user) => {
                resolve(`
                  <div class="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg hover:bg-slate-700/50 transition-colors">
                    <div class="flex items-center gap-4">
                      <img src="${
                        user.picture
                      }" class="object-cover w-12 h-12 rounded-full" alt="${
                        user.username
                      }">
                      <span class="font-bold text-white">${user.username}</span>
                    </div>
                    <button data-action="cancel" data-id="${req.toId}" 
                      class="px-3 py-2 text-sm rounded-md bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors">
                      ${i18next.t("action.cancel", "Cancel")}
                    </button>
                  </div>
                `);
              },
              () => {
                resolve("");
              },
            );
          });
        });

        Promise.all(requestsPromises)
          .then((requestsHTML) => {
            const validRequests = requestsHTML.filter((html) => html !== "");
            container.innerHTML = validRequests.join("");
            this.isRendering = false;
          })
          .catch(() => {
            console.error("Error rendering sent requests");
            this.isRendering = false;
          });
      } else {
        this.isRendering = false;
      }
    }
  }

  public render() {
    this.appContainer.innerHTML = "";

    const page = document.createElement("div");
    page.className =
      "min-h-screen w-full bg-slate-950 p-4 sm:p-6 lg:p-8 font-mono text-slate-300 overflow-y-auto relative";
    page.innerHTML = `
      <div class="absolute inset-0 z-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px]"></div>
      <div class="absolute left-1/4 top-1/4 z-0 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-cyan-900 to-transparent opacity-30 blur-3xl animate-aurora"></div>
      <div class="absolute right-1/4 bottom-1/4 z-0 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-fuchsia-900 to-transparent opacity-30 blur-3xl animate-aurora animation-delay-4000"></div>
    `;

    const container = document.createElement("div");
    container.className =
      "relative z-10 max-w-6xl mx-auto h-full flex flex-col";

    container.innerHTML = `
      <header class="flex-shrink-0 flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
        <h1 class="text-4xl font-bold text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]">
          ${i18next.t("profile.friends", "Friends")}
        </h1>
        <div class="flex items-center gap-4">
          <button id="add-friend-btn" class="px-4 py-2 text-sm rounded-lg bg-cyan-600/50 hover:bg-cyan-600 border border-cyan-500 hover:border-cyan-400 transition-all text-white">
            ${i18next.t("action.add", "Add Friend")}
          </button>
          <button id="refresh-btn" class="px-4 py-2 text-sm rounded-lg bg-green-600/50 hover:bg-green-600 border border-green-500 hover:border-green-400 transition-all text-white">
            ${i18next.t("action.refresh", "Refresh")}
          </button>
          <div id="language-switcher-container"></div>
          <button id="back-to-profile" class="px-4 py-2 text-sm rounded-lg bg-slate-700/50 hover:bg-slate-700 border border-slate-600 hover:border-cyan-400 transition-all text-white">
            ${i18next.t("action.back", "Back to Profile")}
          </button>
        </div>
      </header>

      <div class="flex-shrink-0 flex items-center border-b border-slate-700 mb-6">
        <button data-view="friends" class="tab-btn px-4 py-3 text-lg transition-colors ${
          this.currentView === "friends"
            ? "text-cyan-400 border-b-2 border-cyan-400"
            : "text-slate-400 hover:text-slate-300"
        }">
          ${i18next.t("request.friend", "My Friends")}
        </button>
        <button data-view="received" class="tab-btn px-4 py-3 text-lg transition-colors ${
          this.currentView === "received"
            ? "text-cyan-400 border-b-2 border-cyan-400"
            : "text-slate-400 hover:text-slate-300"
        }">
          ${i18next.t("request.receive", "Received")}
        </button>
        <button data-view="sent" class="tab-btn px-4 py-3 text-lg transition-colors ${
          this.currentView === "sent"
            ? "text-cyan-400 border-b-2 border-cyan-400"
            : "text-slate-400 hover:text-slate-300"
        }">
          ${i18next.t("request.send", "Sent")}
        </button>
      </div>

      <main id="friends-content" class="flex-grow overflow-y-auto pr-4 space-y-4 min-h-0">
        <div class="text-slate-400 text-center py-8">${i18next.t(
          "action.loading",
        )}</div>
      </main>

      <div id="add-friend-modal" class="fixed inset-0 z-50 hidden items-center justify-center bg-black/50 backdrop-blur-sm">
        <div class="bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-md mx-4">
          <h3 class="text-xl font-bold text-white mb-4">${i18next.t(
            "action.add",
            "Add Friend",
          )}</h3>
          <p class="text-slate-400 mb-4">${i18next.t(
            "request.id",
            "Enter friend username or ID",
          )}</p>
          <input type="text" id="friend-username-input" placeholder="${i18next.t(
            "placeholder.username",
            "Username",
          )}" 
            class="w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-2 text-white placeholder-slate-500 mb-4 focus:outline-none focus:border-cyan-400">
          <div class="flex gap-3 justify-end">
            <button id="cancel-add-friend" class="px-4 py-2 text-sm rounded-md bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors">
              ${i18next.t("action.cancel", "Cancel")}
            </button>
            <button id="confirm-add-friend" class="px-4 py-2 text-sm rounded-md bg-cyan-600 hover:bg-cyan-500 text-white transition-colors">
              ${i18next.t("action.send", "Send Request")}
            </button>
          </div>
        </div>
      </div>
    `;

    const languageSwitcherContainer = container.querySelector(
      "#language-switcher-container",
    );
    if (languageSwitcherContainer) {
      languageSwitcherContainer.appendChild(this.languageSwitcher.render());
    }

    container.querySelectorAll(".tab-btn").forEach((button) => {
      button.addEventListener("click", () => {
        this.currentView = button.getAttribute("data-view") as FriendsView;
        container.querySelectorAll(".tab-btn").forEach((btn) => {
          const view = btn.getAttribute("data-view");
          if (view === this.currentView) {
            btn.className =
              "tab-btn px-4 py-3 text-lg transition-colors text-cyan-400 border-b-2 border-cyan-400";
          } else {
            btn.className =
              "tab-btn px-4 py-3 text-lg transition-colors text-slate-400 hover:text-slate-300";
          }
        });
        this.updateContent();
      });
    });

    container
      .querySelector("#back-to-profile")
      ?.addEventListener("click", () => {
        switchPage("/profile");
      });

    container.querySelector("#refresh-btn")?.addEventListener("click", () => {
      ft_Notification.alert("action.loading", "info");
      this.loadFriendsData();
    });

    container
      .querySelector("#add-friend-btn")
      ?.addEventListener("click", () => {
        const modal = document.getElementById("add-friend-modal");
        const input = document.getElementById(
          "friend-username-input",
        ) as HTMLInputElement;
        if (modal && input) {
          modal.classList.remove("hidden");
          modal.classList.add("flex");
          input.value = "";
          input.focus();
        }
      });

    container
      .querySelector("#cancel-add-friend")
      ?.addEventListener("click", () => {
        this.closeAddFriendModal();
      });

    container
      .querySelector("#confirm-add-friend")
      ?.addEventListener("click", () => {
        this.sendFriendRequest();
      });

    container
      .querySelector("#add-friend-modal")
      ?.addEventListener("click", (e) => {
        if (e.target === e.currentTarget) {
          this.closeAddFriendModal();
        }
      });

    container
      .querySelector("#friend-username-input")
      ?.addEventListener("keypress", (e) => {
        if ((e as KeyboardEvent).key === "Enter") {
          this.sendFriendRequest();
        }
      });

    container
      .querySelector("#friends-content")
      ?.addEventListener("click", (e) => {
        const target = e.target as HTMLElement;
        if (target.tagName === "BUTTON" && target.dataset.action) {
          this.handleAction(target.dataset.action, target.dataset.id!);
        }
      });

    page.appendChild(container);
    this.appContainer.appendChild(page);

    setTimeout(() => this.updateContent(), 100);
  }
}

export default FriendsPage;
