import { Request, Response, NextFunction } from "express";
import { UUID } from "crypto";
import jwt from "jsonwebtoken";
import { db }  from "../db/index";
import { users } from "../db/schema";
import { eq } from "drizzle-orm";


export interface AuthRequest extends Request {
    user?: UUID;
    token?: string;
}

export const auth = async(req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const token = req.header("x-auth-token");
        if(!token) {
            return res.status(401).json({message: "No auth token, access denied!"});
        }
        const isVerifiedToken = jwt.verify(token, `${process.env.JWT_SECRET}`);
        if(isVerifiedToken) {
            const token_id = isVerifiedToken as { id: UUID };
            const [user] = await db.select().from(users).where(eq(users.id, token_id.id));
            if(!user) {
                return res.status(401).json({message: "User not found!"});
            }
            req.user = token_id.id;
            req.token = token;
            next();
        } else {
            return res.status(401).json({message: "Token verification failed!"});
        }
    } catch(e) {
        return res.status(500).json({message: "Server Issue!", error: e});
    }
}