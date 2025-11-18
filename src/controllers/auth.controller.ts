import { Request , Response} from "express";
import bcrypt from "bcryptjs";
import { db } from "../db/index";
import { users , NewUser, User } from "../db/schema";
import { eq } from "drizzle-orm";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();


interface SignUpBody {
    name: string;
    email: string;
    password: string;
}

interface SingInBody {
    email: string,
    password: string
}

export const validateToken = async (req: Request, res: Response) => {
    try {
        const token = req.header("x-auth-token");
        if(!token) {
            return res.status(400).json(false);
        }
        const isVerifiedToken = jwt.verify(token, `${process.env.JWT_SECRET}`);
        if(isVerifiedToken) {
            return res.json(true);
        } else {
            return res.json(false);
        }
    } catch(err) {
        return res.status(500).json({message: "Server Issue!", error: err});
    }
}

export const signupController = async (req: Request<{},{},SignUpBody>, res: Response) => {
    try {
        const {name, email, password} = req.body;
        if( !name || !email || !password ) {
            return res.status(400).json({error: "Missing required fields: name, email, password"});
        }
        const existUser = await db.select().from(users).where(eq(users.email, email));
        if(existUser.length > 0){
            return res.status(400).json({error: "User with same email already exists"});
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser: NewUser = {
            name: name,
            email: email,
            password: hashedPassword
        };
        const result = await db.insert(users).values(newUser).returning();
        const user = result[0];
        if (!user) {
            return res.status(500).json({ error: "Failed to create user" });
        }
        const token = jwt.sign({id: user.id},`${process.env.JWT_SECRET}`, {expiresIn: "180m"});
        return res.status(201).json({token: token, user: user });
    } catch(err) {
        return res.status(500).json({error: `Server Issue ${err}`});
    }
}

export const loginController = async (req: Request<{},{}, SingInBody>, res: Response) => {
    try{
        
        const { email, password } = req.body;
        if(!email || !password ) {
            return res.status(400).json({error: "Missing required fields: email, password"});   
        }
        const [existUser] = await db.select().from(users).where(eq(users.email, email));

        if(!existUser) {
            return res.status(404).json({message: "User does not exists!"});
        }

        const authorizedUser = await bcrypt.compare(password, existUser.password);
        if(authorizedUser) {
            const token = jwt.sign({id: existUser.id}, `${process.env.JWT_SECRET}`, {expiresIn: "180m"});
            return res.status(201).json({ token: token,  user: existUser});
        } else {
            return res.status(401).json({message: "Password is incorrect!", error: "Unauthorized user!"});
        }

    }catch(err) {
        return res.status(500).json({error: `Server Issue: ${err}`});
    }

}
