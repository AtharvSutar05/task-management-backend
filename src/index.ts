import express, { urlencoded } from 'express';
import authRouter from './routes/auth.route';
import taskRouter from './routes/task.route';
import { auth } from './middlewares/auth';
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/auth', authRouter);
app.use('/task', auth, taskRouter);

app.listen(5000, () => {
    console.log('Server is running on port 5000');
});