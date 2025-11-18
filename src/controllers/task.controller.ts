import { eq, sql } from 'drizzle-orm';
import { db } from '../db/index';
import { tasks, NewTask } from '../db/schema';
import { AuthRequest } from '../middlewares/auth';
import { Request, Response } from "express";

export const getTasks = async(req: AuthRequest, res: Response) => {
    try {
        const allTasks =  await db.select().from(tasks).where(eq(tasks.uid, req.user!));
        res.status(200).json(allTasks);
    } catch(e) {
        res.status(500).json({message: "Server Issue!", error: e});
    }
}

export const createTask = async(req: AuthRequest, res: Response) => {
    try {
        req.body = { ...req.body, uid: req.user };
        const newTask: NewTask = req.body;
        const [task] = await db.insert(tasks).values(newTask).returning();
        res.status(201).json(task);
    } catch(e) {
        console.log(e);
        res.status(500).json({message: "Server Issue!", error: e});
    }
};

export const deleteTask = async(req: Request, res: Response) => {
    try {
        const { task_id }: {task_id: string} = req.body;
        await db.delete(tasks).where(eq(tasks.id, task_id));
        res.status(200).send(true);
    } catch(e) {
        res.status(500).json({message: "Server Issue!", error: e});
    }
}

export const syncTasks = async (req: AuthRequest, res: Response) => {
    try {
        const taskList = req.body;
        const values = taskList.map((t: any) => ({
            id: t.id,  
            title: t.title,
            description: t.description,
            hex_color: t.hex_color,
            due_at: t.due_at,
            uid: req.user,
            created_at: new Date(t.created_at),
            updated_at: new Date(t.updated_at),
        }));

        const result = await db.insert(tasks)
            .values(values)
            .onConflictDoUpdate({
                target: tasks.id,  // upsert based on primary key
                set: {
                    title: sql`excluded.title`,
                    description: sql`excluded.description`,
                    hex_color: sql`excluded.hex_color`,
                    due_at: sql`excluded.due_at`,
                    updated_at: new Date(), 
                },
            })
            .returning();
            
        res.status(200).json(result);
    } catch(e) {
        console.log(e);
        res.status(500).json({message: "Server Issue!", error: e});
    }
};

