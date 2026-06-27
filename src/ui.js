/**
 * UI Interaction Logic
 * Handles chat display, input, message management, and tool integration
 */

class GrokUI {
  constructor(apiClient, config) {
    this.api = apiClient;
    this.config = config;
    this.messages = [];
    this.isLoading = false;

    this.initDOM();
    this.attachEventListeners();
  }

  initDOM() {
    // Create main container
    const container = document.getElementById('app') || document.body;
    container.innerHTML = `
      <div id="grok-container" class="grok-container">
        <div class="grok-header">
          <h1>${this.config.ui.displayName}</h1>
          <p class="subtitle">Uncensored AI Analysis + Tools</p>
        </div>
        <div id="chat-messages" class="chat-messages"></div>
        <div class="chat-input-area">
          <textarea 
            id="message-input" 
            placeholder="Ask Grok anything (no filters)... or 'tell me a joke'..."
            rows="3"
          ></textarea>
          <button id="send-btn" class="send-btn">Send</button>
        </div>
        <div id="loading" class="loading hidden">
          <span>Grok is thinking...</span>
        </div>
      </div>
    `;

    this.chatMessages = document.getElementById('chat-messages');
    this.messageInput = document.getElementById('message-input');
    this.sendBtn = document.getElementById('send-btn');
    this.loadingIndicator = document.getElementById('loading');
  }

  attachEventListeners() {
    this.sendBtn.addEventListener('click', () => this.sendMessage());
    this.messageInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.sendMessage();
      }
    });
  }

  async sendMessage() {
    const userMessage = this.messageInput.value.trim();
    if (!userMessage || this.isLoading) return;

    // Add user message to UI and state
    this.addMessageToUI('user', userMessage);
    this.messages.push({ role: 'user', content: userMessage });
    this.messageInput.value = '';

    // Show loading indicator
    this.setLoading(true);

    try {
      // Check if user is asking for a joke
      const jokeKeywords = ['joke', 'funny', 'laugh', 'humour', 'humor', 'knock knock', 'programming joke', 'punchline'];
      const isJokeRequest = jokeKeywords.some(keyword => userMessage.toLowerCase().includes(keyword));

      let response = '';

      if (isJokeRequest && typeof JokeGenerator !== 'undefined') {
        // Fetch joke first
        let jokeData = null;
        try {
          if (userMessage.toLowerCase().includes('programming')) {
            jokeData = await JokeGenerator.getProgrammingJoke();
          } else if (userMessage.toLowerCase().includes('knock knock')) {
            jokeData = await JokeGenerator.getKnockKnockJoke();
          } else {
            jokeData = await JokeGenerator.getRandomJoke();
          }

          // Add context about fetching the joke to the message
          const jokeContext = `[I just fetched a ${jokeData.category} joke from JokeAPI for you]\n\n${jokeData.formatted}`;
          this.messages[this.messages.length - 1].content += ` [Tool Used: JokeGenerator]`;
          this.addMessageToUI('assistant', jokeContext);
          response = jokeContext;
        } catch (jokeError) {
          response = `I wanted to fetch a joke for you, but ran into an issue: ${jokeError.message}. Let me tell you one from memory instead...`;
          const apiResponse = await this.api.chat(this.messages);
          response = apiResponse;
        }
      } else {
        // Get response from API for non-joke requests
        response = await this.api.chat(this.messages);
        this.addMessageToUI('assistant', response);
      }

      // Add assistant message to state (if not already added)
      if (!isJokeRequest || typeof JokeGenerator === 'undefined') {
        this.messages.push({ role: 'assistant', content: response });
      } else {
        this.messages.push({ role: 'assistant', content: response });
      }

      // Trim conversation if it exceeds limit
      if (this.messages.length > this.config.ui.conversationLimit) {
        this.messages = this.messages.slice(-this.config.ui.conversationLimit);
      }
    } catch (error) {
      this.addMessageToUI('error', `Error: ${error.message}`);
    } finally {
      this.setLoading(false);
    }
  }

  addMessageToUI(role, content) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message message-${role}`;
    messageDiv.innerHTML = `
      <div class="message-content">${this.escapeHtml(content).replace(/\n/g, '<br>')}</div>
    `;
    this.chatMessages.appendChild(messageDiv);
    this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
  }

  setLoading(loading) {
    this.isLoading = loading;
    this.loadingIndicator.classList.toggle('hidden', !loading);
    this.sendBtn.disabled = loading;
  }

  escapeHtml(text) {
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;',
    };
    return text.replace(/[&<>"']/g, (m) => map[m]);
  }
}

// Browser export
if (typeof window !== 'undefined') {
  window.GrokUI = GrokUI;
}