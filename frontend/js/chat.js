// Chat page functionality

let documents = [];
let selectedDocs = [];
let chatHistory = [];

// Initialize chat page
async function initChat() {
    // Protect page
    const isAuthenticated = await protectPage();
    if (!isAuthenticated) return;

    // Load documents
    await loadChatDocuments();

    // Check if a specific document was selected
    const selectedDoc = localStorage.getItem('selectedDoc');
    if (selectedDoc) {
        selectedDocs = [selectedDoc];
        localStorage.removeItem('selectedDoc');
    }

    // Setup event listeners
    setupChatListeners();
}

// Load documents for chat
async function loadChatDocuments() {
    try {
        const response = await apiCall('/api/documents');
        if (response.ok) {
            documents = await response.json();
            renderDocumentSelector();
        }
    } catch (error) {
        console.error('Error loading documents:', error);
    }
}

// Render document selector
function renderDocumentSelector() {
    const selector = document.getElementById('documentSelector');

    if (documents.length === 0) {
        selector.innerHTML = '<p class="empty-state" data-i18n="noDocs">No documents available</p>';
        applyTranslations();
        return;
    }

    selector.innerHTML = documents.map(doc => `
        <label class="doc-checkbox">
            <input type="checkbox" value="${doc.id}" ${selectedDocs.includes(doc.id) ? 'checked' : ''}>
            <span>📄 ${doc.filename}</span>
        </label>
    `).join('');

    // Add change listeners
    selector.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            if (e.target.checked) {
                selectedDocs.push(e.target.value);
            } else {
                selectedDocs = selectedDocs.filter(id => id !== e.target.value);
            }
        });
    });
}

// Setup chat event listeners
function setupChatListeners() {
    const chatForm = document.getElementById('chatForm');
    const exportBtn = document.getElementById('exportChatBtn');
    const summarizeBtn = document.getElementById('summarizeBtn');
    const keyPointsBtn = document.getElementById('keyPointsBtn');

    chatForm.addEventListener('submit', handleChatSubmit);
    exportBtn.addEventListener('click', exportChat);
    summarizeBtn.addEventListener('click', () => summarizeSelected());
    keyPointsBtn.addEventListener('click', () => getKeyPointsSelected());
}

// Handle chat submission
async function handleChatSubmit(e) {
    e.preventDefault();

    const chatInput = document.getElementById('chatInput');
    const question = chatInput.value.trim();

    if (!question) return;

    if (selectedDocs.length === 0) {
        alert('Please select at least one document');
        return;
    }

    // Add user message to chat
    addMessage('user', question);
    chatInput.value = '';

    // Show typing indicator
    showTypingIndicator();

    try {
        const response = await apiCall('/api/chat', {
            method: 'POST',
            body: JSON.stringify({
                document_ids: selectedDocs,
                question: question
            })
        });

        removeTypingIndicator();

        if (response.ok) {
            const data = await response.json();
            addMessage('ai', data.answer, data.sources);

            // Update stats
            stats.totalQuestions++;
            updateStats();

            // Add to recent questions
            addRecentQuestion(question);
        } else {
            addMessage('ai', 'Sorry, I encountered an error. Please try again.');
        }
    } catch (error) {
        console.error('Chat error:', error);
        removeTypingIndicator();
        addMessage('ai', 'Network error. Please check your connection and try again.');
    }
}

// Add message to chat
function addMessage(type, text, sources = null) {
    const chatMessages = document.getElementById('chatMessages');
    
    // Remove welcome message if it exists
    const welcomeMsg = chatMessages.querySelector('.welcome-message');
    if (welcomeMsg) {
        welcomeMsg.remove();
    }

    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;

    const avatar = type === 'user' ? '👤' : '🤖';
    
    let sourcesHTML = '';
    if (sources && sources.length > 0) {
        sourcesHTML = `
            <div class="message-sources">
                <h4>📚 Sources:</h4>
                <div class="source-list">
                    ${sources.map(s => `
                        <div class="source-item">
                            📄 ${s.document} - Page ${s.page}
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    messageDiv.innerHTML = `
        <div class="message-avatar">${avatar}</div>
        <div class="message-content">
            <div class="message-text">${text}</div>
            ${sourcesHTML}
            <div class="message-time">${new Date().toLocaleTimeString()}</div>
        </div>
    `;

    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // Store in history
    chatHistory.push({ type, text, sources, timestamp: new Date() });
}

// Show typing indicator
function showTypingIndicator() {
    const chatMessages = document.getElementById('chatMessages');
    const indicator = document.createElement('div');
    indicator.className = 'message ai typing-indicator-msg';
    indicator.id = 'typingIndicator';
    indicator.innerHTML = `
        <div class="message-avatar">🤖</div>
        <div class="message-content">
            <div class="typing-indicator">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        </div>
    `;
    chatMessages.appendChild(indicator);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Remove typing indicator
function removeTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) {
        indicator.remove();
    }
}

// Add recent question
function addRecentQuestion(question) {
    const recentQuestions = document.getElementById('recentQuestions');
    
    // Remove empty state
    const emptyState = recentQuestions.querySelector('.empty-state');
    if (emptyState) {
        emptyState.remove();
    }

    const questionDiv = document.createElement('div');
    questionDiv.className = 'recent-question';
    questionDiv.textContent = question.substring(0, 50) + (question.length > 50 ? '...' : '');
    questionDiv.addEventListener('click', () => {
        document.getElementById('chatInput').value = question;
    });

    recentQuestions.insertBefore(questionDiv, recentQuestions.firstChild);

    // Keep only last 10
    while (recentQuestions.children.length > 10) {
        recentQuestions.removeChild(recentQuestions.lastChild);
    }
}

// Export chat
async function exportChat() {
    if (chatHistory.length === 0) {
        alert('No chat history to export');
        return;
    }

    try {
        const response = await apiCall('/api/export-chat', {
            method: 'POST',
            body: JSON.stringify({ chat_history: chatHistory })
        });

        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `chat_${Date.now()}.txt`;
            a.click();
        }
    } catch (error) {
        console.error('Export error:', error);
        alert('Failed to export chat');
    }
}

// Summarize selected documents
async function summarizeSelected() {
    if (selectedDocs.length === 0) {
        alert('Please select documents first');
        return;
    }

    showTypingIndicator();

    try {
        const response = await apiCall('/api/summarize-document', {
            method: 'POST',
            body: JSON.stringify({ document_id: selectedDocs[0] })
        });

        removeTypingIndicator();

        if (response.ok) {
            const data = await response.json();
            addMessage('ai', `📝 Summary:\n\n${data.summary}`);
        }
    } catch (error) {
        console.error('Error:', error);
        removeTypingIndicator();
    }
}

// Get key points for selected documents
async function getKeyPointsSelected() {
    if (selectedDocs.length === 0) {
        alert('Please select documents first');
        return;
    }

    showTypingIndicator();

    try {
        const response = await apiCall('/api/keypoints', {
            method: 'POST',
            body: JSON.stringify({ document_id: selectedDocs[0] })
        });

        removeTypingIndicator();

        if (response.ok) {
            const data = await response.json();
            const keyPoints = data.key_points.join('\n');
            addMessage('ai', `🔑 Key Points:\n\n${keyPoints}`);
        }
    } catch (error) {
        console.error('Error:', error);
        removeTypingIndicator();
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', initChat);