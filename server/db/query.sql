CREATE TABLE IF NOT EXISTS games(
	id SERIAL PRIMARY KEY,
	hash UUID UNIQUE NOT NULL,

	event VARCHAR,
	site VARCHAR,
	link VARCHAR

	white VARCHAR(32) NOT NULL,
	black VARCHAR(32) NOT NULL,

	result VARCHAR NOT NULL,

	utc_date DATE,
	utc_time TIME,

	white_elo SMALLINT NOT NULL,
	black_elo SMALLINT NOT NULL,

	variant VARCHAR(16),
	time_control VARCHAR(16),

	eco VARCHAR(3) NOT NULL,
	opening VARCHAR(64) NOT NULL,

	termination VARCHAR(64),

	white_acc NUMERIC NOT NULL,
	black_acc NUMERIC NOT NULL,
	white_perf_elo SMALLINT NOT NULL,
	black_perf_elo SMALLINT NOT NULL
);

CREATE TABLE IF NOT EXISTS halfmoves(
	game_id UUID NOT NULL REFERENCES games(id),

	num SMALLINT NOT NULL,
	color VARCHAR(1) NOT NULL,

	san VARCHAR(8) NOT NULL,
	lan VARCHAR(4) NOT NULL,
	fen VARCHAR(90) NOT NULL,

	cps SMALLINT NOT NULL,
	mate SMALLINT,

	win_pct NUMERIC NOT NULL,
	acc NUMERIC NOT NULL,

    phase VARCHAR(1) NOT NULL
);

CREATE TABLE IF NOT EXISTS users(
    id SERIAL PRIMARY KEY,

    name VARCHAR(32) UNIQUE NOT NULL,

    lichess_name VARCHAR(32),
    chess_com_name VARCHAR(32),    
    CHECK ((lichess_name IS NOT NULL) OR (chess_com_name IS NOT NULL))
);
