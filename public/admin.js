const API_URL = 'http://localhost:3001/api';

// State
let currentEditQuestion = null;

// DOM Elements
const navLinks = document.querySelectorAll('.nav-link[data-section]');
const contentSections = document.querySelectorAll('.content-section');
const statsGrid = document.getElementById('statsGrid');
const filterCategory = document.getElementById('filterCategory');
const filterType = document.getElementById('filterType');
const loadQuestionsBtn = document.getElementById('loadQuestions');
const questionsContainer = document.getElementById('questionsContainer');
const addCategory = document.getElementById('addCategory');
const addType = document.getElementById('addType');
const addQuestionText = document.getElementById('addQuestionText');
const addQuestionBtn = document.getElementById('addQuestionBtn');
const editModal = document.getElementById('editModal');
const closeEditModal = document.getElementById('closeEditModal');
const cancelEdit = document.getElementById('cancelEdit');
const editQuestionText = document.getElementById('editQuestionText');
const saveEdit = document.getElementById('saveEdit');

// Navigation
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const section = link.dataset.section;
        
        // Update active nav link
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        
        // Show corresponding section
        contentSections.forEach(s => s.classList.remove('active'));
        document.getElementById(section).classList.add('active');
        
        // Load data if needed
        if (section === 'dashboard') {
            loadStats();
        }
    });
});

// Load Statistics
async function loadStats() {
    try {
        statsGrid.innerHTML = '<div class="loading">Loading statistics...</div>';
        
        const response = await fetch(`${API_URL}/admin/stats`);
        const data = await response.json();
        
        if (response.ok) {
            displayStats(data.stats);
        } else {
            statsGrid.innerHTML = '<p class="empty-state">Failed to load statistics</p>';
        }
    } catch (error) {
        console.error('Error loading stats:', error);
        statsGrid.innerHTML = '<p class="empty-state">Error loading statistics</p>';
    }
}

function displayStats(stats) {
    const categories = [
        { id: 'normal', name: 'Normal', icon: '😊' },
        { id: 'couple', name: 'Couple', icon: '💑' },
        { id: 'party', name: 'Party', icon: '🎉' },
        { id: 'spicy', name: 'Spicy', icon: '🔥' }
    ];
    
    let html = '';
    
    categories.forEach(cat => {
        const catStats = stats[cat.id];
        const totalTruths = catStats.truths.total;
        const totalDares = catStats.dares.total;
        const totalQuestions = totalTruths + totalDares;
        
        html += `
            <div class="stat-card">
                <div class="stat-card-header">
                    <div class="stat-card-title">${cat.name}</div>
                    <div class="stat-card-icon">${cat.icon}</div>
                </div>
                <div class="stat-card-value">${totalQuestions}</div>
                <div class="stat-card-details">
                    <div class="stat-detail">
                        <span class="stat-detail-label">Truths</span>
                        <span>${totalTruths} (${catStats.truths.default}+${catStats.truths.custom})</span>
                    </div>
                    <div class="stat-detail">
                        <span class="stat-detail-label">Dares</span>
                        <span>${totalDares} (${catStats.dares.default}+${catStats.dares.custom})</span>
                    </div>
                </div>
            </div>
        `;
    });
    
    statsGrid.innerHTML = html;
}

// Load Questions
loadQuestionsBtn.addEventListener('click', async () => {
    const category = filterCategory.value;
    const type = filterType.value;
    
    try {
        questionsContainer.innerHTML = '<div class="loading">Loading questions...</div>';
        
        const response = await fetch(`${API_URL}/admin/questions/${category}/${type}`);
        const data = await response.json();
        
        if (response.ok) {
            displayQuestions(data.questions);
        } else {
            questionsContainer.innerHTML = `<p class="empty-state">Error: ${data.error}</p>`;
        }
    } catch (error) {
        console.error('Error loading questions:', error);
        questionsContainer.innerHTML = '<p class="empty-state">Failed to load questions</p>';
    }
});

function displayQuestions(questions) {
    if (questions.length === 0) {
        questionsContainer.innerHTML = '<p class="empty-state">No questions found</p>';
        return;
    }
    
    let html = '';
    
    questions.forEach(q => {
        html += `
            <div class="question-item" data-id="${q.id}">
                <div class="question-header">
                    <span class="question-badge ${q.source}">${q.source}</span>
                    <div class="question-actions">
                        <button class="btn btn-edit" onclick="editQuestion('${q.id}', '${q.category}', '${q.type}', \`${q.text.replace(/`/g, '\\`')}\`)">
                            ✏️ Edit
                        </button>
                        <button class="btn btn-danger" onclick="deleteQuestion('${q.id}', '${q.category}', '${q.type}')">
                            🗑️ Delete
                        </button>
                    </div>
                </div>
                <div class="question-text">${q.text}</div>
                <div class="question-id">ID: ${q.id}</div>
            </div>
        `;
    });
    
    questionsContainer.innerHTML = html;
}

// Edit Question
function editQuestion(id, category, type, text) {
    currentEditQuestion = { id, category, type };
    editQuestionText.value = text;
    editModal.classList.add('active');
}

closeEditModal.addEventListener('click', () => {
    editModal.classList.remove('active');
    currentEditQuestion = null;
});

cancelEdit.addEventListener('click', () => {
    editModal.classList.remove('active');
    currentEditQuestion = null;
});

editModal.addEventListener('click', (e) => {
    if (e.target === editModal) {
        editModal.classList.remove('active');
        currentEditQuestion = null;
    }
});

saveEdit.addEventListener('click', async () => {
    if (!currentEditQuestion) return;
    
    const text = editQuestionText.value.trim();
    
    if (!text) {
        alert('Question text cannot be empty!');
        return;
    }
    
    try {
        saveEdit.disabled = true;
        saveEdit.textContent = 'Saving...';
        
        const response = await fetch(`${API_URL}/admin/question`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                id: currentEditQuestion.id,
                text: text,
                category: currentEditQuestion.category,
                type: currentEditQuestion.type
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('✅ Question updated successfully!');
            editModal.classList.remove('active');
            currentEditQuestion = null;
            // Reload questions
            loadQuestionsBtn.click();
        } else {
            alert('❌ Error: ' + data.error);
        }
    } catch (error) {
        console.error('Error updating question:', error);
        alert('❌ Failed to update question');
    } finally {
        saveEdit.disabled = false;
        saveEdit.textContent = 'Save Changes';
    }
});

// Delete Question
async function deleteQuestion(id, category, type) {
    if (!confirm('Are you sure you want to delete this question?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/admin/question/${id}/${category}/${type}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('✅ Question deleted successfully!');
            // Reload questions
            loadQuestionsBtn.click();
        } else {
            alert('❌ Error: ' + data.error);
        }
    } catch (error) {
        console.error('Error deleting question:', error);
        alert('❌ Failed to delete question');
    }
}

// Add Question
addQuestionBtn.addEventListener('click', async () => {
    const category = addCategory.value;
    const type = addType.value;
    const text = addQuestionText.value.trim();
    
    if (!text) {
        alert('Please enter a question!');
        return;
    }
    
    try {
        addQuestionBtn.disabled = true;
        addQuestionBtn.textContent = 'Adding...';
        
        const response = await fetch(`${API_URL}/admin/question`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                category: category,
                type: type,
                text: text
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('✅ Question added successfully!');
            addQuestionText.value = '';
            // Reload stats if on dashboard
            if (document.getElementById('dashboard').classList.contains('active')) {
                loadStats();
            }
        } else {
            alert('❌ Error: ' + data.error);
        }
    } catch (error) {
        console.error('Error adding question:', error);
        alert('❌ Failed to add question');
    } finally {
        addQuestionBtn.disabled = false;
        addQuestionBtn.textContent = 'Add Question';
    }
});

// Make functions global for onclick handlers
window.editQuestion = editQuestion;
window.deleteQuestion = deleteQuestion;

// Load stats on page load
loadStats();
