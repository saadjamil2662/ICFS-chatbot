document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');
    const sendBtn = document.getElementById('send-btn');

    function scrollToBottom() {
        chatBox.scrollTop = chatBox.scrollHeight;
    }

    function addMessage(content, isUser = false) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${isUser ? 'user' : 'assistant'}`;
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        
        if (isUser) {
            contentDiv.textContent = content;
        } else {
            contentDiv.innerHTML = marked.parse(content);
        }
        
        msgDiv.appendChild(contentDiv);
        chatBox.appendChild(msgDiv);
        scrollToBottom();
        return msgDiv;
    }

    function addCitations(messageDiv, sources) {
        if (!sources || sources.length === 0) return;

        const expander = document.createElement('div');
        expander.className = 'citations-expander';

        const header = document.createElement('div');
        header.className = 'citations-header';
        header.textContent = `Sources (${sources.length})`;
        
        const content = document.createElement('div');
        content.className = 'citations-content';

        sources.forEach((src, idx) => {
            const item = document.createElement('div');
            item.className = 'citation-item';
            
            const idTitle = document.createElement('div');
            idTitle.className = 'citation-id';
            idTitle.textContent = `[${idx + 1}] ID: ${src.id || 'N/A'}`;
            
            const docInfo = document.createElement('div');
            docInfo.innerHTML = `<strong>Source:</strong> ${src.source_document || 'N/A'}<br><strong>Original Q:</strong> ${src.question || 'N/A'}`;
            
            item.appendChild(idTitle);
            item.appendChild(docInfo);
            content.appendChild(item);
        });

        header.addEventListener('click', () => {
            expander.classList.toggle('open');
        });

        expander.appendChild(header);
        expander.appendChild(content);
        messageDiv.appendChild(expander);
    }

    function addWarning(messageDiv) {
        const warning = document.createElement('div');
        warning.className = 'warning-badge';
        warning.innerHTML = `⚠️ Contains hedged or unverified information.`;
        messageDiv.appendChild(warning);
    }

    function addTypingIndicator() {
        const msgDiv = document.createElement('div');
        msgDiv.className = 'message assistant typing';
        msgDiv.id = 'typing-indicator';
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        
        const indicator = document.createElement('div');
        indicator.className = 'typing-indicator';
        indicator.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';
        
        contentDiv.appendChild(indicator);
        msgDiv.appendChild(contentDiv);
        chatBox.appendChild(msgDiv);
        scrollToBottom();
    }

    function removeTypingIndicator() {
        const indicator = document.getElementById('typing-indicator');
        if (indicator) {
            indicator.remove();
        }
    }

    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const text = userInput.value.trim();
        if (!text) return;

        // UI Updates for sending
        addMessage(text, true);
        userInput.value = '';
        userInput.disabled = true;
        sendBtn.disabled = true;
        
        addTypingIndicator();

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt: text })
            });

            if (!response.ok) {
                throw new Error('Network response was not ok');
            }

            const data = await response.json();
            
            removeTypingIndicator();
            const assistantMsg = addMessage(data.answer, false);
            
            if (data.sources && data.sources.length > 0) {
                addCitations(assistantMsg, data.sources);
            }
            
            if (data.unverified_flag) {
                addWarning(assistantMsg);
            }

        } catch (error) {
            console.error('Error:', error);
            removeTypingIndicator();
            addMessage("Sorry, I encountered an error while processing your request.", false);
        } finally {
            userInput.disabled = false;
            sendBtn.disabled = false;
            userInput.focus();
            scrollToBottom();
        }
    });
});
