require("dotenv").config()

const express = require("express");
const db = require("./db");

const morgan = require("morgan");

const app = express();


app.use(morgan("dev"));
app.use(express.json());

app.get("/api/v1/games", async(req, res) => {
    try {
        const query = await db.query("SELECT * FROM games");

        res.status(200).json({
            status: "success",
            numRows: query.rows.length,
            data: {
                games: query.rows
            }
        });
    } catch(err) {console.log(err)}    
});

const port = process.env.LOCAL_PORT || 3003;
app.listen(port, () => {
    console.log(`Server has started and is listening on port ${port}...`);
});
