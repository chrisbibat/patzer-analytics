import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";

import multer from "multer";
import gameStore from "./gameStore.js";

import * as gameProc from "./gameProc.js";
import sql from "./database/index.js";

const storage = gameStore();
const upload = multer({ storage });

const app = express();

app.use(cors());
app.use(express.json());


app.get("/api/v1/stats/:user", async(req, res) => {
    const userRes = await sql`
        SELECT lichess_name
        FROM users
        WHERE name = ${req.params["user"]}
    `;

    const lichess_name = userRes.at(0)["lichess_name"];
    
    const userStatsRes = await sql`
        WITH player_stats AS (
            SELECT games.id, white, black, white_perf_elo, black_perf_elo
            FROM games
            LEFT JOIN game_stats
            ON games.id = game_stats.id
            ${
                req.query.opening ? sql`WHERE opening LIKE ${req.query.opening + '%'}`
                : sql``
            }
        )

        SELECT ROUND(AVG(white_perf_elo)) AS perf_elo
        FROM player_stats
        WHERE white = ${lichess_name}

        UNION ALL

        SELECT ROUND(AVG(black_perf_elo)) AS perf_elo
        FROM player_stats
        WHERE black = ${lichess_name};
    `;

    const perfEloAsWhite = userStatsRes.at(0)["perf_elo"];
    const perfEloAsBlack = userStatsRes.at(1)["perf_elo"];

    try {
        res.status(200).json({
            status: "success",
            data: {
                perf_elo_as_white: perfEloAsWhite,
                perf_elo_as_black: perfEloAsBlack
            }
        });
    } catch(err) {
        console.log(err);
    }
});

app.post("/api/v1/game-upload", upload.single("file"), async(req, res) => {
    // Handle Multer error
    
    try {    
        res.status(200).json({
            status: "success",
        });
    } catch(err) {
        console.log(err);
    }
});

const port = process.env.PORT || 5000;
app.listen(port, () => {
    console.log(`Server has started and is listening on port ${port}...`);
});
