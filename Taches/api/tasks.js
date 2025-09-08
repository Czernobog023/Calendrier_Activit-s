// C'est notre "base de données" en mémoire sur le serveur.
// Elle sera partagée par tous les utilisateurs de votre application.
let data = {
    tasks: []
};

// C'est la fonction principale de notre serveur.
// Elle reçoit les requêtes de l'application et y répond.
export default function handler(request, response) {
    // Si la requête est un GET, on renvoie simplement toutes les données
    if (request.method === 'GET') {
        return response.status(200).json(data.tasks);
    }

    // Si la requête est un POST, cela signifie qu'une action est effectuée
    if (request.method === 'POST') {
        const { action, user, taskId, title, description } = request.body;

        try {
            switch (action) {
                case 'propose':
                    const newTask = {
                        id: `task_${Date.now()}`,
                        title,
                        description,
                        proposer: user,
                        validator: null,
                        status: 'pending',
                        proposedAt: new Date().toISOString()
                    };
                    data.tasks.push(newTask);
                    break;

                case 'validate':
                    const taskToValidate = data.tasks.find(t => t.id === taskId);
                    if (taskToValidate && taskToValidate.proposer !== user) {
                        taskToValidate.status = 'active';
                        taskToValidate.validator = user;
                        taskToValidate.approvedAt = new Date().toISOString();
                    }
                    break;

                    
                     case 'addSouvenir':
                    const taskForSouvenir = data.tasks.find(t => t.id === taskId);
                    // On vérifie que la tâche existe, qu'elle est bien terminée, et qu'on a une URL d'image
                    if (taskForSouvenir && taskForSouvenir.status === 'completed' && imageUrl) {
                        if (!taskForSouvenir.souvenirs) {
                            taskForSouvenir.souvenirs = []; // Crée le tableau s'il n'existe pas
                        }
                        taskForSouvenir.souvenirs.push(imageUrl);
                    }
                    break;

                case 'complete':
                    const taskToComplete = data.tasks.find(t => t.id === taskId);
                    if (taskToComplete) {
                        taskToComplete.status = 'completed';
                    }
                    break;
                
                case 'delete':
                case 'reject':
                    data.tasks = data.tasks.filter(t => t.id !== taskId);
                    break;

                default:
                    throw new Error('Action non reconnue');
            }

            // Si tout s'est bien passé, on renvoie la nouvelle liste de tâches complète et à jour.
            return response.status(200).json(data.tasks);

        } catch (error) {
            return response.status(400).json({ error: error.message });
        }
    }
    
    // Si la méthode n'est ni GET ni POST
    return response.status(405).end();
}