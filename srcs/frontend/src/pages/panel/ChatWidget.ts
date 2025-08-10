class ChatWidget {
  private widgetElement: HTMLDivElement;
  private isOpen = false;

  constructor() {
    this.widgetElement = document.createElement('div');
    this.widgetElement.className = 'fixed bottom-4 right-4 sm:right-8 z-40 font-mono';
  }

  private toggleChat() {
    this.isOpen = !this.isOpen;
    const chatWindow = this.widgetElement.querySelector('#chat-window') as HTMLElement;
    const chatBubble = this.widgetElement.querySelector('#chat-bubble') as HTMLElement;

    if (this.isOpen) {
      chatWindow.classList.remove('hidden');
      chatBubble.classList.add('hidden');
      chatWindow.style.animationName = 'fade-in-up';
    } else {
      chatWindow.style.animationName = 'fade-out-down';
      chatWindow.onanimationend = () => {
        chatWindow.classList.add('hidden');
        chatBubble.classList.remove('hidden');
        chatWindow.onanimationend = null;
      };
    }
  }

  public render(): HTMLElement {
    this.widgetElement.innerHTML = `
      <div id="chat-window" class="hidden animate-component w-[calc(100vw-2rem)] sm:w-96 h-[60vh] sm:h-[32rem] bg-slate-800 rounded-lg border border-slate-700/50 shadow-2xl flex flex-col text-slate-300">
        <header class="flex items-center justify-between p-3 bg-slate-900/50 border-b border-slate-700/50">
          <h4 class="font-bold text-white">Live Chat</h4>
          <button id="close-chat-btn" class="text-slate-500 hover:text-white">&times;</button>
        </header>
        <div class="flex-grow p-3 space-y-2 overflow-y-auto"></div>
        <input type="text" placeholder="Message..." class="w-full bg-slate-900/50 border-t border-slate-700 px-3 py-2 text-white placeholder-slate-500">
      </div>
      <button id="chat-bubble" class="w-16 h-16 rounded-full bg-cyan-500/80 hover:bg-cyan-400 text-white flex items-center justify-center shadow-lg">
        <svg class="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
      </button>
    `;
    this.widgetElement.querySelector('#chat-bubble')?.addEventListener('click', () => this.toggleChat());
    this.widgetElement.querySelector('#close-chat-btn')?.addEventListener('click', () => this.toggleChat());
    return this.widgetElement;
  }
}

export { ChatWidget };