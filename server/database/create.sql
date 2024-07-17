CREATE TABLE IF NOT EXISTS games(
	id UUID PRIMARY KEY,

	event VARCHAR,
	site VARCHAR,

	white VARCHAR(32) NOT NULL,
	black VARCHAR(32) NOT NULL,

	result VARCHAR NOT NULL,

	utc_timestamp DATE NOT NULL

	white_elo SMALLINT NOT NULL,
	black_elo SMALLINT NOT NULL,

	variant VARCHAR(32) NOT NULL,
	time_control VARCHAR(16),

	eco VARCHAR(3) NOT NULL,
	opening VARCHAR(64) NOT NULL,

	termination VARCHAR(32),

	white_acc NUMERIC NOT NULL,
	black_acc NUMERIC NOT NULL
);

CREATE TABLE IF NOT EXISTS half_moves(
	game_id UUID NOT NULL REFERENCES games(id),

	move_num SMALLINT NOT NULL,
	color VARCHAR(1) NOT NULL,

	san VARCHAR(8) NOT NULL,
	lan VARCHAR(5) NOT NULL,
	fen VARCHAR(90) NOT NULL,

	cps SMALLINT NOT NULL,
	mate SMALLINT,

	win_pct NUMERIC NOT NULL,
	acc NUMERIC NOT NULL,

    phase VARCHAR(1) NOT NULL
);

CREATE TABLE IF NOT EXISTS users(
    name VARCHAR(32) PRIMARY KEY,

    lichess_name VARCHAR(32),
    chess_com_name VARCHAR(32),    
    CHECK ((lichess_name IS NOT NULL) OR (chess_com_name IS NOT NULL))
);

INSERT INTO users(name, lichess_name) VALUES('seabass', 'seabass927');
