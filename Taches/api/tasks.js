// Serveur avec une seule liste de tâches pour plus de robustesse
let tasks = [];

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
                    break;

                case 'validate':
                    const taskToValidate = tasks.find(t => t.id === taskId);
                    if (taskToValidate && taskToValidate.proposer !== user) {
                        taskToValidate.status = 'active';
                        taskToValidate.validator = user;
                    }
                    break;

                case 'complete':
                    const taskToComplete = tasks.find(t => t.id === taskId);
                    if (taskToComplete) {
                        taskToComplete.status = 'completed';
                        taskToComplete.completedBy = user; // On note qui a terminé la tâche
                    }
                    break;
                
                case 'addSouvenir':
                    const taskForSouvenir = tasks.find(t => t.id === taskId);
                    if (taskForSouvenir && imageUrl) {
                        if (!taskForSouvenir.souvenirs) taskForSouvenir.souvenirs = [];
                        taskForSouvenir.souvenirs.push(imageUrl);
                    }
                    break;

                case 'delete':
                case 'reject':
                    tasks = tasks.filter(t => t.id !== taskId);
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
