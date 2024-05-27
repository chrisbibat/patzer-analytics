CREATE TABLE IF NOT EXISTS games(
	id VARCHAR PRIMARY KEY,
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
	whiteGameElo SMALLINT,	
	blackGameElo SMALLINT
);

CREATE TABLE IF NOT EXISTS moves(
	gameId VARCHAR REFERENCES games(id),
	moveNum SMALLINT,
	whiteMove VARCHAR,
	whiteCntpwns SMALLINT,
	whiteWinPcnt NUMERIC,
	whiteMoveAcc NUMERIC,
	blackMove VARCHAR,	
	blackCntpwns SMALLINT,	
	blackWinPcnt NUMERIC,	
	blackMoveAcc NUMERIC	
);
