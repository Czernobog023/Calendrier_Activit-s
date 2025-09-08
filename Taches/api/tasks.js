let data = { tasks: [] };
export default function handler(request, response) {
    if (request.method === 'GET') { return response.status(200).json(data.tasks); }
    if (request.method === 'POST') {
        const { action, user, taskId, title, description, imageUrl } = request.body;
        try {
            switch (action) {
                case 'propose': const newTask = { id: `task_${Date.now()}`, title, description, proposer: user, validator: null, status: 'pending', souvenirs: [] }; data.tasks.push(newTask); break;
                case 'validate': const taskToValidate = data.tasks.find(t => t.id === taskId); if (taskToValidate && taskToValidate.proposer !== user) { taskToValidate.status = 'active'; taskToValidate.validator = user; } break;
                case 'complete': const taskToComplete = data.tasks.find(t => t.id === taskId); if (taskToComplete) { taskToComplete.status = 'completed'; } break;
                case 'addSouvenir': const taskForSouvenir = data.tasks.find(t => t.id === taskId); if (taskForSouvenir && taskForSouvenir.status === 'completed' && imageUrl) { if (!taskForSouvenir.souvenirs) { taskForSouvenir.souvenirs = []; } taskForSouvenir.souvenirs.push(imageUrl); } break;
                case 'delete': case 'reject': data.tasks = data.tasks.filter(t => t.id !== taskId); break;
                default: throw new Error('Action non reconnue');
            }
            return response.status(200).json(data.tasks);
        } catch (error) { return response.status(400).json({ error: error.message }); }
    }
    return response.status(405).end();
}
