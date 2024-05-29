CREATE TABLE IF NOT EXISTS games(
	id UUID PRIMARY KEY,

	event VARCHAR,
	site VARCHAR,

	white VARCHAR(32) NOT NULL,
	black VARCHAR(32) NOT NULL,

	result VARCHAR NOT NULL,

	utc_date DATE,
	utc_time TIME,

	white_elo SMALLINT NOT NULL,
	black_elo SMALLINT NOT NULL,

	variant VARCHAR(16),
	time_control VARCHAR(8),

	eco VARCHAR(3) NOT NULL,
	opening VARCHAR(64) NOT NULL,

	termination VARCHAR(64),

	white_acc NUMERIC NOT NULL,
	black_acc NUMERIC NOT NULL,
	white_perf_elo SMALLINT NOT NULL,
	black_perf_elo SMALLINT NOT NULL
);

CREATE TABLE IF NOT EXISTS moves(
	game_id UUID NOT NULL REFERENCES games(id),

	num SMALLINT NOT NULL,

	white_san VARCHAR(8) NOT NULL,
	white_cps SMALLINT NOT NULL,
	white_win_pct NUMERIC NOT NULL,
	white_acc NUMERIC NOT NULL,

	black_san VARCHAR(8) NOT NULL,
	black_cps SMALLINT NOT NULL,
	black_win_pct NUMERIC NOT NULL,
	black_acc NUMERIC NOT NULL,

    phase VARCHAR(7) NOT NULL
);

CREATE TABLE IF NOT EXISTS users(
    id SERIAL PRIMARY KEY,

    name VARCHAR(32) UNIQUE NOT NULL,

    lichess_name VARCHAR(32),
    chess_com_name VARCHAR(32),    
    CHECK ((lichess_name IS NOT NULL) OR (chess_com_name IS NOT NULL))
);
