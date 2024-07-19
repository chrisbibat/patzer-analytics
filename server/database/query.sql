SELECT * FROM games;
SELECT * FROM game_stats;

SELECT * FROM halfmoves;
SELECT * FROM halfmove_stats;

SELECT * FROM users;


/* Overall ELO */

/*SELECT ROUND(AVG(q.color_elo), 2) as color_elo
FROM(
    SELECT
        white as player,
        white_elo as color_elo
    FROM games
    WHERE white = 'seabass927'
    UNION ALL
    SELECT
        black as player,
        black_elo as color_elo
    FROM games
    WHERE black = 'seabass927'
) as q;*/

/* To Date */

/*SELECT ROUND(AVG(q.elo), 2) as white_avg_elo
FROM(
    SELECT
        white as player,
        white_elo as elo,
        utc_date
    FROM games
    WHERE white = 'seabass927'
    UNION ALL
    SELECT
        black as player,
        black_elo as elo,
        utc_date
    FROM games
    WHERE black = 'seabass927'
) as q
WHERE utc_date < '2024-06-02';*/


/* Overall Accuracy */

/*SELECT ROUND(AVG(q.color_acc), 2) as color_acc
FROM(
    SELECT
        white as player,
        white_acc as color_acc
    FROM games
    WHERE white = 'seabass927'
    UNION ALL
    SELECT
        black as player,
        black_acc as color_acc
    FROM games
    WHERE black = 'seabass927'
) as q
GROUP BY q.player;*/
