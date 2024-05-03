CREATE TABLE IF NOT EXISTS games(
	gameId VARCHAR PRIMARY KEY,
	event VARCHAR,
	site VARCHAR,
	date DATE,
	white VARCHAR,
	black VARCHAR,
	result VARCHAR,
	utcDate DATE,
	utcTime TIME,
	whiteELO SMALLINT,
	blackELO SMALLINT,
	whiteRatingDiff SMALLINT,
	blackRatingDiff SMALLINT,
	variant VARCHAR,
	timeControl VARCHAR,
	eco VARCHAR,
	opening VARCHAR,
	termination VARCHAR,
	whiteGameAcc NUMERIC,
	blackGameAcc NUMERIC,
	whiteGameELO SMALLINT,	
	blackGameELO SMALLINT
);

CREATE TABLE IF NOT EXISTS moves(
	gameId VARCHAR REFERENCES games(gameId),
	moveNum SMALLINT,
	whiteMove VARCHAR,
	whiteMoveEval NUMERIC,
	whiteCntpwns SMALLINT,
	whiteWinPcnt NUMERIC,
	whiteMoveAcc NUMERIC,
	blackMove VARCHAR,
	blackMoveEval NUMERIC,
	blackCntpwns SMALLINT,
	blackWinPcnt NUMERIC,
	blackMoveAcc NUMERIC	
);