import dotenv from "dotenv";
dotenv.config();

import postgres from "postgres";
const sql = postgres({
    host: process.env.PGHOST,
    user: process.env.PGUSER,
    database: process.env.PGDATABASE,
    password: process.env.PGPASSWORD,
    port: process.env.PGPORT
});

export default sql;
