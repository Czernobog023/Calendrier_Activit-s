// Serveur avec persistance des données améliorée
// Simuler une persistance avec un store global qui survit aux redémarrages de l'API
let tasks = global.tasksStore || [];

export default function handler(request, response) {
    // Si la requête est un GET, on renvoie simplement la liste complète
    if (request.method === 'GET') {
        return response.status(200).json(tasks);
    }

    // Si la requête est un POST, on traite une action
    if (request.method === 'POST') {
        const { action, user, taskId, title, description, imageUrl } = request.body;

        try {
            switch (action) {
                case 'propose':
                    const newTask = {
                        id: `task_${Date.now()}`,
                        title, description,
                        proposer: user,
                        validator: null,
                        status: 'pending',
                        souvenirs: []
                    };
                    tasks.push(newTask);
                    global.tasksStore = tasks;
                    break;

                case 'validate':
                    const taskToValidate = tasks.find(t => t.id === taskId);
                    if (taskToValidate && taskToValidate.proposer !== user) {
                        taskToValidate.status = 'active';
                        taskToValidate.validator = user;
                        global.tasksStore = tasks;
                    }
                    break;

                case 'complete':
                    const taskToComplete = tasks.find(t => t.id === taskId);
                    if (taskToComplete) {
                        taskToComplete.status = 'completed';
                        taskToComplete.completedBy = user;
                        taskToComplete.completedAt = new Date().toISOString();
                        global.tasksStore = tasks;
                    }
                    break;
                
                case 'addSouvenir':
                    const taskForSouvenir = tasks.find(t => t.id === taskId);
                    if (taskForSouvenir && imageUrl) {
                        if (!taskForSouvenir.souvenirs) taskForSouvenir.souvenirs = [];
                        taskForSouvenir.souvenirs.push({
                            url: imageUrl,
                            addedBy: user,
                            addedAt: new Date().toISOString()
                        });
                        global.tasksStore = tasks;
                    }
                    break;

                case 'delete':
                case 'reject':
                    const taskToDelete = tasks.find(t => t.id === taskId);
                    if (taskToDelete) {
                        // Seul le proposeur peut supprimer une tâche en attente
                        // Ou n'importe qui peut supprimer une tâche terminée
                        if ((taskToDelete.status === 'pending' && taskToDelete.proposer === user) || 
                            (taskToDelete.status === 'completed')) {
                            tasks = tasks.filter(t => t.id !== taskId);
                            global.tasksStore = tasks;
                        } else {
                            throw new Error('Vous n\'avez pas l\'autorisation de supprimer cette tâche');
                        }
                    }
                    break;

                default:
                    throw new Error('Action non reconnue');
            }

            // Après chaque action, on renvoie la liste complète et à jour.
            return response.status(200).json(tasks);

        } catch (error) {
            return response.status(400).json({ error: error.message });
        }
    }
    
    return response.status(405).end();
}
