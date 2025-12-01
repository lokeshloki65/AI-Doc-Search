// Dashboard page functionality

let documents = [];
let stats = {
    totalDocs: 0,
    totalQuestions: 0,
    totalChunks: 0
};

// Initialize dashboard
async function initDashboard() {
    // Protect page
    const isAuthenticated = await protectPage();
    if (!isAuthenticated) return;

    // Load user info
    const user = await getCurrentUser();
    if (user) {
        document.getElementById('userName').textContent = user.name;
    }

    // Load documents and stats
    await loadDocuments();
    updateStats();

    // Setup event listeners
    setupEventListeners();
}

// Setup event listeners
function setupEventListeners() {
    const selectFileBtn = document.getElementById('selectFileBtn');
    const pdfFile = document.getElementById('pdfFile');
    const uploadArea = document.getElementById('uploadArea');

    selectFileBtn.addEventListener('click', () => {
        pdfFile.click();
    });

    pdfFile.addEventListener('change', handleFileUpload);

    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = 'var(--primary-color)';
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.style.borderColor = 'var(--border-color)';
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = 'var(--border-color)';
        
        const files = e.dataTransfer.files;
        if (files.length > 0 && files[0].type === 'application/pdf') {
            pdfFile.files = files;
            handleFileUpload();
        } else {
            alert('Please drop a PDF file');
        }
    });
}

// Handle file upload
async function handleFileUpload() {
    const pdfFile = document.getElementById('pdfFile');
    const file = pdfFile.files[0];

    if (!file) return;

    const uploadProgress = document.getElementById('uploadProgress');
    const uploadStatus = document.getElementById('uploadStatus');
    const progressFill = document.getElementById('progressFill');

    uploadProgress.style.display = 'block';
    uploadStatus.textContent = 'Uploading...';
    progressFill.style.width = '30%';

    try {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch(`${API_BASE_URL}/api/upload-pdf`, {
            method: 'POST',
            credentials: 'include',
            body: formData
        });

        if (response.ok) {
            progressFill.style.width = '100%';
            uploadStatus.textContent = 'Processing complete!';
            
            setTimeout(() => {
                uploadProgress.style.display = 'none';
                progressFill.style.width = '0%';
                pdfFile.value = '';
                loadDocuments();
            }, 1500);
        } else {
            const error = await response.json();
            uploadStatus.textContent = 'Upload failed: ' + (error.detail || 'Unknown error');
            uploadStatus.style.color = 'var(--error)';
        }
    } catch (error) {
        console.error('Upload error:', error);
        uploadStatus.textContent = 'Upload failed. Please try again.';
        uploadStatus.style.color = 'var(--error)';
    }
}

// Load documents from API
async function loadDocuments() {
    try {
        const response = await apiCall('/api/documents');
        if (response.ok) {
            documents = await response.json();
            renderDocuments();
            updateStats();
        }
    } catch (error) {
        console.error('Error loading documents:', error);
    }
}

// Render documents list
function renderDocuments() {
    const documentsList = document.getElementById('documentsList');

    if (documents.length === 0) {
        documentsList.innerHTML = '<p class="empty-state" data-i18n="noDocsYet">No documents uploaded yet. Upload your first PDF above!</p>';
        applyTranslations();
        return;
    }

    documentsList.innerHTML = documents.map(doc => `
        <div class="document-card">
            <div class="document-info">
                <div class="doc-icon">📄</div>
                <div class="doc-details">
                    <h3>${doc.filename}</h3>
                    <div class="doc-meta">
                        ${doc.chunks || 0} chunks • Uploaded ${new Date(doc.uploaded_at).toLocaleDateString()}
                    </div>
                </div>
            </div>
            <div class="document-actions">
                <button class="btn btn-sm btn-primary" onclick="openChat('${doc.id}')">
                    💬 Chat
                </button>
                <button class="btn btn-sm btn-secondary" onclick="summarizeDoc('${doc.id}')">
                    📝 Summarize
                </button>
                <button class="btn btn-sm btn-secondary" onclick="getKeyPoints('${doc.id}')">
                    🔑 Key Points
                </button>
                <button class="btn btn-sm" style="background: var(--error); color: white;" onclick="deleteDoc('${doc.id}')">
                    🗑️ Delete
                </button>
            </div>
        </div>
    `).join('');
}

// Update stats
function updateStats() {
    stats.totalDocs = documents.length;
    stats.totalChunks = documents.reduce((sum, doc) => sum + (doc.chunks || 0), 0);

    document.getElementById('totalDocs').textContent = stats.totalDocs;
    document.getElementById('totalQuestions').textContent = stats.totalQuestions;
    document.getElementById('totalChunks').textContent = stats.totalChunks;
}

// Open chat with document
function openChat(docId) {
    localStorage.setItem('selectedDoc', docId);
    window.location.href = 'chat.html';
}

// Summarize document
async function summarizeDoc(docId) {
    if (!confirm('Generate summary for this document?')) return;

    try {
        const response = await apiCall('/api/summarize-document', {
            method: 'POST',
            body: JSON.stringify({ document_id: docId })
        });

        if (response.ok) {
            const data = await response.json();
            alert('Summary:\n\n' + data.summary);
        } else {
            alert('Failed to generate summary');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error generating summary');
    }
}

// Get key points
async function getKeyPoints(docId) {
    if (!confirm('Extract key points from this document?')) return;

    try {
        const response = await apiCall('/api/keypoints', {
            method: 'POST',
            body: JSON.stringify({ document_id: docId })
        });

        if (response.ok) {
            const data = await response.json();
            alert('Key Points:\n\n' + data.key_points.join('\n'));
        } else {
            alert('Failed to extract key points');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error extracting key points');
    }
}

// Delete document
async function deleteDoc(docId) {
    if (!confirm('Are you sure you want to delete this document?')) return;

    try {
        const response = await apiCall(`/api/documents/${docId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            await loadDocuments();
        } else {
            alert('Failed to delete document');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error deleting document');
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', initDashboard);