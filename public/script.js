document.addEventListener('DOMContentLoaded', () => {
  const chatForm = document.getElementById('chat-form');
  const userInput = document.getElementById('user-input');
  const chatBox = document.getElementById('chat-box');
  const container = document.querySelector('.chat-container');

  // Conversation history
  let conversation = [];

  /**
   * Add message to chatbox
   */
  function addMessageToChatbox(role, text, isHTML = false) {
    const messageElement = document.createElement('div');
    messageElement.classList.add('chat-message', `${role}-message`);

    if (isHTML) {
      messageElement.innerHTML = text;
    } else {
      const formattedText = text
        .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')
        .replace(/\n/g, '<br>');

      messageElement.innerHTML = formattedText;
    }

    chatBox.appendChild(messageElement);
    chatBox.scrollTop = chatBox.scrollHeight;

    return messageElement;
  }

  /**
   * Create typing indicator bubble
   */
  function createTypingIndicator() {
    const typingBubble = document.createElement('div');
    typingBubble.classList.add('chat-message', 'model-message', 'typing');

    typingBubble.innerHTML = `
      <div class="typing-dots">
        <span></span>
        <span></span>
        <span></span>
      </div>
    `;

    chatBox.appendChild(typingBubble);
    chatBox.scrollTop = chatBox.scrollHeight;

    return typingBubble;
  }

  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const userMessage = userInput.value.trim();
    if (!userMessage) return;

    // 💗 Activate layout on first message
    if (!container.classList.contains('active')) {
      container.classList.add('active');
    }

    // Add user message
    addMessageToChatbox('user', userMessage);
    conversation.push({ role: 'user', text: userMessage });

    userInput.value = '';

    // Show typing indicator
    const typingElement = createTypingIndicator();

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversation }),
      });

      if (!response.ok) throw new Error('Failed to get response from server.');

      const data = await response.json();

      // Remove typing indicator
      typingElement.remove();

      if (data && data.result) {
        addMessageToChatbox('model', data.result);
        conversation.push({ role: 'model', text: data.result });
      } else {
        addMessageToChatbox('model', 'Sorry, no response received.');
      }

    } catch (error) {
      console.error('Error fetching chat response:', error);

      typingElement.remove();
      addMessageToChatbox('model', `Error: ${error.message}`);
    }

    chatBox.scrollTop = chatBox.scrollHeight;
  });
});