import Router from "express";
import { signupController, loginController, validateToken} from "../controllers/auth.controller";
import { auth, AuthRequest } from "../middlewares/auth";
import { db } from '../db/index';
import { eq } from 'drizzle-orm';
import { users } from '../db/schema';
const authRouter = Router();

authRouter.post("/signup", signupController);
authRouter.post("/login", loginController);
authRouter.post("/validatetoken", validateToken);
authRouter.get("/getuserdata", auth, async (req: AuthRequest, res) => {
    if(!req.user) {
        res.status(401).json({message: "User not found!"});
    }
    const [user] = await db.select().from(users).where(eq(users.id, req.user!));
    res.status(202).json(user);
});

export default authRouter;