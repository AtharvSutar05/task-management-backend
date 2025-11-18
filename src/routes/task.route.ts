import { Router } from 'express';
import { createTask, deleteTask, getTasks, syncTasks } from '../controllers/task.controller';
const taskRouter = Router();

taskRouter.post('/create', createTask);
taskRouter.get('/gettasks', getTasks);
taskRouter.delete('/deletetask', deleteTask);
taskRouter.post('/sync', syncTasks);


export default taskRouter;
