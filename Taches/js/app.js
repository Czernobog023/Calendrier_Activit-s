// Application Collaborative Maya & Rayanha - Version Finale Stable
class TaskManager {
    constructor() {
        this.currentUser = localStorage.getItem('taskAppUser') || 'Maya';
        this.data = { tasks: [] };
        this.elements = this._getElements();
        this.isOnline = navigator.onLine;
        this.lastSync = null;
        this._init();
    }

    async _init() {
        console.log("🚀 Application initialisée");
        this._setupEventListeners();
        this._setupOfflineHandling();
        this.loadFromLocalStorage();
        await this.syncWithServer();
        this.startPolling();
    }

    _getElements() {
        return {
            currentUserSelect: document.getElementById('currentUser'),
            tabs: document.querySelectorAll('.tab-link'),
            tabContents: document.querySelectorAll('.tab-content'),
            pendingTasksContainer: document.getElementById('pendingTasksContainer'),
            activeTasksContainer: document.getElementById('activeTasksContainer'),
            completedTasksContainer: document.getElementById('completedTasksContainer'),
            pendingEmpty: document.getElementById('pendingEmpty'),
            activeEmpty: document.getElementById('activeEmpty'),
            completedEmpty: document.getElementById('completedEmpty'),
            pendingBadge: document.getElementById('pendingBadge'),
            activeBadge: document.getElementById('activeBadge'),
            addTaskBtn: document.getElementById('addTaskBtn'),
            modal: document.getElementById('taskModal'),
            closeModalBtn: document.getElementById('closeModalBtn'),
            taskForm: document.getElementById('taskForm'),
            taskTitleInput: document.getElementById('taskTitleInput'),
            taskDescInput: document.getElementById('taskDescInput')
        };
    }

    _setupEventListeners() {
        this.elements.currentUserSelect.value = this.currentUser;
        this.elements.currentUserSelect.addEventListener('change', () => {
            this.currentUser = this.elements.currentUserSelect.value;
            localStorage.setItem('taskAppUser', this.currentUser);
            this._render();
        });

        this.elements.tabs.forEach(tab => tab.addEventListener('click', () => this._switchTab(tab.dataset.tab)));
        this.elements.addTaskBtn.addEventListener('click', () => this._openModal());
        this.elements.closeModalBtn.addEventListener('click', () => this._closeModal());
        this.elements.modal.addEventListener('click', (e) => { if (e.target === this.elements.modal) this._closeModal(); });
        this.elements.taskForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const title = this.elements.taskTitleInput.value.trim();
            const description = this.elements.taskDescInput.value.trim();
            if (title) {
                this._handleTaskAction('propose', { title, description });
                this._closeModal();
            }
        });
    }

    _render() {
        const pendingTasks = this.data.tasks.filter(t => t.status === 'pending');
        const activeTasks = this.data.tasks.filter(t => t.status === 'active');
        const completedTasks = this.data.tasks.filter(t => t.status === 'completed');

        this.elements.pendingBadge.textContent = pendingTasks.length;
        this.elements.activeBadge.textContent = activeTasks.length;
        this.elements.pendingBadge.style.display = pendingTasks.length > 0 ? 'inline-block' : 'none';
        this.elements.activeBadge.style.display = activeTasks.length > 0 ? 'inline-block' : 'none';

        this._renderTaskList(this.elements.pendingTasksContainer, pendingTasks, this.elements.pendingEmpty);
        this._renderTaskList(this.elements.activeTasksContainer, activeTasks, this.elements.activeEmpty);
        this._renderTaskList(this.elements.completedTasksContainer, completedTasks, this.elements.completedEmpty);
    }

    _renderTaskList(container, tasks, emptyState) {
        container.innerHTML = '';
        emptyState.style.display = tasks.length > 0 ? 'none' : 'block';
        tasks.forEach(task => container.appendChild(this._createTaskCard(task)));
    }

    _createTaskCard(task) {
        const card = document.createElement('div');
        card.className = 'task-card';
        const isProposer = task.proposer === this.currentUser;
        let actionsHtml = '', souvenirsHtml = '';
        switch (task.status) {
            case 'pending': if (!isProposer) { actionsHtml = `<button class="btn btn-success" data-action="validate" data-id="${task.id}"><i class="fas fa-check"></i> Valider</button><button class="btn btn-danger" data-action="reject" data-id="${task.id}"><i class="fas fa-times"></i> Rejeter</button>`; } else { actionsHtml = `<button class="btn" disabled><i class="fas fa-clock"></i> En attente</button><button class="btn btn-danger" data-action="delete" data-id="${task.id}"><i class="fas fa-trash"></i> Annuler</button>`; } break;
            case 'active': actionsHtml = `<button class="btn btn-primary" data-action="complete" data-id="${task.id}"><i class="fas fa-check-double"></i> Terminer</button>`; break;
            case 'completed': 
                actionsHtml = `<button class="btn btn-souvenir" data-action="addSouvenir" data-id="${task.id}"><i class="fas fa-camera-retro"></i> Ajouter souvenir</button><button class="btn btn-danger" data-action="delete" data-id="${task.id}"><i class="fas fa-trash"></i> Effacer</button>`; 
                if (task.souvenirs && task.souvenirs.length > 0) { 
                    souvenirsHtml = `<div class="task-souvenirs"><h4>Souvenirs</h4><div class="souvenirs-gallery">${task.souvenirs.map(souvenir => {
                        const url = typeof souvenir === 'string' ? souvenir : souvenir.url;
                        const addedBy = souvenir.addedBy || 'Inconnu';
                        return `<img src="${url}" alt="Souvenir ajouté par ${addedBy}" class="souvenir-img" title="Ajouté par ${addedBy}">`;
                    }).join('')}</div></div>`; 
                } 
                break;
        }
        const descriptionHtml = task.description ? `<p class="task-description">${task.description}</p>` : '';
        const metaInfo = task.status === 'pending' ? `Proposée par ${task.proposer}` : (task.status === 'active' ? `Validée par ${task.validator}`: `Terminée par ${task.completedBy || '...'}`);
        card.innerHTML = `<div class="task-header">${task.title}</div>${descriptionHtml}<div class="task-meta">${metaInfo}</div><div class="task-actions">${actionsHtml}</div>${souvenirsHtml}`;
        card.querySelector('.task-actions').addEventListener('click', (e) => { const button = e.target.closest('button'); if (button) { const action = button.dataset.action; const id = button.dataset.id; if (action && id) this._handleTaskAction(action, { taskId: id }); } });
        return card;
    }

    async _handleTaskAction(action, payload = {}) {
        if (action === 'addSouvenir') {
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.accept = 'image/*';
            fileInput.onchange = async (event) => {
                const file = event.target.files[0];
                if (!file) return;
                try {
                    const responseUpload = await fetch(`/api/upload?filename=${file.name}`, { method: 'POST', body: file, headers: { 'Content-Type': file.type } });
                    if (!responseUpload.ok) throw new Error("L'envoi de l'image a échoué.");
                    const newBlob = await responseUpload.json();
                    await this._performServerAction('addSouvenir', { taskId: payload.taskId, imageUrl: newBlob.url });
                } catch (error) { console.error("Erreur d'envoi du souvenir:", error); }
            };
            fileInput.click();
            return;
        }
        await this._performServerAction(action, payload);
    }

    async _performServerAction(action, payload = {}) {
        this.stopPolling();
        try {
            const response = await fetch('/api/tasks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, user: this.currentUser, ...payload }) });
            if (!response.ok) throw new Error('Erreur du serveur');
            this.data.tasks = await response.json();
            this._render();
        } catch (error) { 
            console.error("Erreur d'action:", error);
            this._showMessage('⚠ ' + error.message, 'error');
        } finally { 
            this.startPolling(); 
        }
    }

    async syncWithServer() {
        try {
            const response = await fetch('/api/tasks');
            if (!response.ok) throw new Error('Erreur du serveur');
            this.data.tasks = await response.json();
            this._render();
        } catch (error) { console.error("Erreur de synchronisation:", error); }
    }

    startPolling() { this.stopPolling(); this.pollingInterval = setInterval(() => this.syncWithServer(), 5000); }
    stopPolling() { if (this.pollingInterval) clearInterval(this.pollingInterval); }
    _switchTab(tabName) { this.elements.tabs.forEach(tab => tab.classList.remove('active')); this.elements.tabContents.forEach(content => content.classList.remove('active')); document.querySelector(`[data-tab="${tabName}"]`).classList.add('active'); document.getElementById(`${tabName}-content`).classList.add('active'); }
    _openModal() { this.elements.modal.classList.add('show'); this.elements.taskTitleInput.focus(); }
    _closeModal() { this.elements.modal.classList.remove('show'); this.elements.taskForm.reset(); }

    // Persistance locale des données
    saveToLocalStorage() {
        try {
            const dataToSave = {
                tasks: this.data.tasks,
                lastSync: this.lastSync,
                timestamp: new Date().toISOString()
            };
            localStorage.setItem('taskAppData', JSON.stringify(dataToSave));
            console.log('💾 Données sauvegardées localement');
        } catch (error) {
            console.error('Erreur de sauvegarde locale:', error);
        }
    }

    loadFromLocalStorage() {
        try {
            const savedData = localStorage.getItem('taskAppData');
            if (savedData) {
                const parsed = JSON.parse(savedData);
                this.data.tasks = parsed.tasks || [];
                this.lastSync = parsed.lastSync;
                console.log('📱 Données chargées depuis le stockage local');
                this._render();
            }
        } catch (error) {
            console.error('Erreur de chargement local:', error);
            this.data.tasks = [];
        }
    }

    // Gestion du mode hors ligne
    _setupOfflineHandling() {
        window.addEventListener('online', () => {
            this.isOnline = true;
            console.log('🌐 Connexion rétablie');
            this._showMessage('✅ Connexion rétablie', 'success');
            this.syncWithServer();
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
            console.log('📱 Mode hors ligne');
            this._showMessage('⚠️ Mode hors ligne - les données seront synchronisées à la reconnexion', 'warning');
        });
    }

    // Affichage des messages utilisateur
    _showMessage(text, type = 'info') {
        const existingMessages = document.querySelectorAll('.app-message');
        existingMessages.forEach(msg => msg.remove());

        const message = document.createElement('div');
        message.className = `app-message app-message-${type}`;
        message.textContent = text;
        message.style.cssText = `
            position: fixed; top: 20px; right: 20px; padding: 12px 20px;
            border-radius: 8px; z-index: 1000; font-weight: 500;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            transform: translateX(100%); transition: transform 0.3s ease;
        `;

        switch (type) {
            case 'success': message.style.backgroundColor = '#10b981'; message.style.color = 'white'; break;
            case 'error': message.style.backgroundColor = '#ef4444'; message.style.color = 'white'; break;
            case 'warning': message.style.backgroundColor = '#f59e0b'; message.style.color = 'white'; break;
            default: message.style.backgroundColor = '#3b82f6'; message.style.color = 'white';
        }

        document.body.appendChild(message);
        setTimeout(() => message.style.transform = 'translateX(0)', 100);
        setTimeout(() => {
            message.style.transform = 'translateX(100%)';
            setTimeout(() => message.remove(), 300);
        }, 4000);
    }
}

document.addEventListener('DOMContentLoaded', () => new TaskManager());
