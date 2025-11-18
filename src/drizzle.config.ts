import { defineConfig } from "drizzle-kit";
import dotenv from "dotenv";
dotenv.config();


export default defineConfig({
    dialect: "postgresql",
    schema: "./db/schema.ts",
    out: "../dist/drizzle",
    dbCredentials: {
        host: `${process.env.DATABASE_HOST}`,
        port: 5432,
        database: `${process.env.DATABASE_NAME}`, 
        user: `${process.env.DATABASE_USER}`,
        password: `${process.env.POSTGRESQL_PASSWORD}`,
        ssl: false
    }
});