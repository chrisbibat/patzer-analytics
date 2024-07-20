/*SELECT * FROM games;
SELECT * FROM game_stats;

SELECT * FROM halfmoves;
SELECT * FROM halfmove_stats;

SELECT * FROM users;*/


/*INSERT INTO game_stats
(id, white_acc, black_acc, white_perf_elo, black_perf_elo)
VALUES
('78650222-6499-5ff8-9138-81aa4b23425d'::UUID, 80.00, 80.00, 1500, 1500);

INSERT INTO game_stats
(id, white_acc, black_acc, white_perf_elo, black_perf_elo)
VALUES
('50616167-acea-5228-8135-4b568f5cdbe5'::UUID, 90.00, 90.00, 1800, 1800);*/


WITH
    player_stats AS (
        SELECT
            games.id, white, black, white_elo, black_elo, white_acc, black_acc
        FROM
            games
        INNER JOIN
            game_stats
        ON
            games.id = game_stats.id
        /*WHERE 
            utc_date <= '2024-06-03' AND utc_time <= '02:00:00'*/
    )

SELECT 'white' AS color, white AS player, ROUND(COALESCE(AVG(elo), 0)) AS elo, ROUND(COALESCE(AVG(acc), 0), 2) AS acc
FROM(
    SELECT
        white,
        white_elo AS elo,
        white_acc AS acc
    FROM
        player_stats
    WHERE
        white = 'seabass927'
    UNION ALL
    SELECT
        black,
        black_elo AS elo,
        black_acc AS acc
    FROM
        player_stats
    WHERE
        black = 'seabass927'
)
GROUP BY white

UNION ALL

SELECT 'black' AS color, black AS player, ROUND(COALESCE(AVG(elo), 0)) AS elo, ROUND(COALESCE(AVG(acc), 0), 2) AS acc
FROM(
    SELECT
        black,
        black_elo AS elo,
        black_acc AS acc
    FROM
        player_stats
    WHERE
        black = 'backitupbackitup'
    UNION ALL
    SELECT
        white,
        white_elo AS elo,
        white_acc AS acc
    FROM
        player_stats
    WHERE
        white = 'backitupbackitup'
)
GROUP BY black;
