// Application Collaborative Maya & Rayanha - Version Connectée au Serveur
class TaskManager {
    constructor() {
        this.currentUser = localStorage.getItem('taskAppUser') || 'Maya';
        this.data = { tasks: [] };
        this.elements = this._getElements();
        this._init();
    }

    async _init() {
        console.log("🚀 Application initialisée en mode connecté");
        this._setupEventListeners();
        await this.syncWithServer(); // Premier chargement des données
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

    // C'est ici que nous ajoutons les espions
    this.elements.taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        console.log("--- Formulaire soumis ! ---"); // ESPION 1

        const title = this.elements.taskTitleInput.value.trim();
        const description = this.elements.taskDescInput.value.trim();
        
        console.log("Titre lu depuis le champ :", `"${title}"`); // ESPION 2

        if (title) {
            console.log("Le titre n'est pas vide. Appel de _handleTaskAction..."); // ESPION 3
            this._handleTaskAction('propose', { title, description });
            this._closeModal();
        } else {
            console.log("Le titre est vide. L'action est ignorée."); // ESPION 4
        }
    });
}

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
        let actionsHtml = '';
        let souvenirsHtml = ''; // Ajout d'une variable pour la galerie de souvenirs

        switch (task.status) {
            case 'pending':
                if (!isProposer) {
                    actionsHtml = `<button class="btn btn-success" data-action="validate" data-id="${task.id}"><i class="fas fa-check"></i> Valider</button>
                                   <button class="btn btn-danger" data-action="reject" data-id="${task.id}"><i class="fas fa-times"></i> Rejeter</button>`;
                } else {
                    actionsHtml = `<button class="btn" disabled><i class="fas fa-clock"></i> En attente</button>
                                   <button class="btn btn-danger" data-action="delete" data-id="${task.id}"><i class="fas fa-trash"></i> Annuler</button>`;
                }
                break;
            case 'active':
                actionsHtml = `<button class="btn btn-primary" data-action="complete" data-id="${task.id}"><i class="fas fa-check-double"></i> Terminer</button>`;
                break;
            case 'completed':
                // CORRIGÉ : Le bouton "Ajouter souvenirs" est maintenant inclus
                actionsHtml = `<button class="btn btn-souvenir" data-action="addSouvenir" data-id="${task.id}"><i class="fas fa-camera-retro"></i> Ajouter souvenirs</button>
                               <button class="btn btn-danger" data-action="delete" data-id="${task.id}"><i class="fas fa-trash"></i> Effacer</button>`;
                
                // Affichage de la galerie de souvenirs si elle existe
                if (task.souvenirs && task.souvenirs.length > 0) {
                    souvenirsHtml = `
                        <div class="task-souvenirs">
                            <h4>Souvenirs</h4>
                            <div class="souvenirs-gallery">
                                ${task.souvenirs.map(url => `<img src="${url}" alt="Souvenir de la tâche" class="souvenir-img">`).join('')}
                            </div>
                        </div>`;
                }
                break;
        }

        const descriptionHtml = task.description ? `<p class="task-description">${task.description}</p>` : '';
        const metaInfo = task.status === 'pending' ? `Proposée par ${task.proposer}` : (task.status === 'active' ? `Validée par ${task.validator}`: `Terminée`);

        // CORRIGÉ : La galerie de souvenirs est maintenant ajoutée à la carte
        card.innerHTML = `<div class="task-header">${task.title}</div>${descriptionHtml}<div class="task-meta">${metaInfo}</div><div class="task-actions">${actionsHtml}</div>${souvenirsHtml}`;
        
        card.querySelector('.task-actions').addEventListener('click', (e) => {
            const button = e.target.closest('button');
            if (button) {
                const action = button.dataset.action;
                const id = button.dataset.id;
                if (action && id) this._handleTaskAction(action, { taskId: id });
            }
        });
        return card;
    }
  

    

_handleTaskAction 

// Assurez-vous d'avoir aussi une fonction _performServerAction
// Si elle n'existe pas, voici une version simple
    // REMPLACEZ LA FONCTION _performServerAction DANS js/app.js PAR CELLE-CI

 async _performServerAction(action, payload = {}) {
        this.stopPolling();
        try {
            const response = await fetch('/api/tasks', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action, user: this.currentUser, ...payload })
            });
            if (!response.ok) throw new Error('Erreur du serveur de tâches');
            
            const updatedTasks = await response.json();

            console.log("ÉTAPE 4 : Réponse FINALE du serveur reçue (liste de tâches) :", updatedTasks);
            if (action === 'addSouvenir') {
                const updatedTask = updatedTasks.find(t => t.id === payload.taskId);
                console.log("Détails de la tâche mise à jour :", updatedTask);
            }

            this.data.tasks = updatedTasks;
            this._render();
        } catch (error) {
            console.error("Erreur d'action serveur :", error);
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
        } catch (error) {
            console.error("Erreur de synchronisation :", error);
        }
    }
    
    startPolling() {
        this.stopPolling();
        this.pollingInterval = setInterval(() => this.syncWithServer(), 5000); // Rafraîchit toutes les 5 secondes
    }

    stopPolling() {
        if (this.pollingInterval) clearInterval(this.pollingInterval);
    }
    
    _switchTab(tabName) {
        this.elements.tabs.forEach(tab => tab.classList.remove('active'));
        this.elements.tabContents.forEach(content => content.classList.remove('active'));
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        document.getElementById(`${tabName}-content`).classList.add('active');
    }

    _openModal() { this.elements.modal.classList.add('show'); this.elements.taskTitleInput.focus(); }
    _closeModal() { this.elements.modal.classList.remove('show'); this.elements.taskForm.reset(); }
}


document.addEventListener('DOMContentLoaded', () => new TaskManager());



