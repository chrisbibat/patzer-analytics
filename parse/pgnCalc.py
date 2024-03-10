import math


# What to do about overall accuracy?
# Do we want to calculate overall accuracy for an arbitrary selection of games?
# Calculate in app because we have access to all games?


def clamp(x, minX, maxX):
    return max(min(x, maxX), minX)


def evals2centipawns(moves: list):
    EVAL_AFTER_WHITE = 2
    EVAL_AFTER_BLACK = 4
    for move in moves:  
        whiteCentipawns = int(move[EVAL_AFTER_WHITE] * 100)
        
        if len(move) > EVAL_AFTER_WHITE + 1:
            blackCentipawns = -1 * (int(move[EVAL_AFTER_BLACK] * 100))
            move.insert(EVAL_AFTER_BLACK + 1, blackCentipawns)

        move.insert(EVAL_AFTER_WHITE + 1, whiteCentipawns)

def calcWinPercents(moves: list):
    WHITE_CENTIPAWNS = 3
    BLACK_CENTIPAWNS = 6

    for move in moves:
        whiteWinPercent = \
            round(50 + 50 * (2 / (1 + math.exp(-0.00368208 * move[WHITE_CENTIPAWNS])) - 1), 2)

        if len(move) > WHITE_CENTIPAWNS + 1:
            blackWinPercent = \
                round(50 + 50 * (2 / (1 + math.exp(-0.00368208 * move[BLACK_CENTIPAWNS])) - 1), 2)
            
            move.insert(BLACK_CENTIPAWNS + 1, blackWinPercent)

        move.insert(WHITE_CENTIPAWNS + 1, whiteWinPercent)        

def calcAccPercents(moves: list):
    WHITE_WIN_PERCENT = 4
    BLACK_WIN_PERCENT = 8

    prevWinPercent = 50.00
    for move in moves:
        whiteAccPercentRaw = \
            round(103.1668 * math.exp(-0.04354 * ((100 - prevWinPercent) - move[WHITE_WIN_PERCENT])) - 3.1669, 2)
        
        whiteAccPercent = clamp(whiteAccPercentRaw, 0, 100)
        prevWinPercent = move[WHITE_WIN_PERCENT]

        if len(move) > WHITE_WIN_PERCENT + 1:
            blackAccPercentRaw = \
                round(103.1668 * math.exp(-0.04354 * ((100 - prevWinPercent) - move[BLACK_WIN_PERCENT])) - 3.1669, 2)
            
            blackAccPercent = clamp(blackAccPercentRaw, 0, 100)
            prevWinPercent = move[BLACK_WIN_PERCENT]

            move.insert(BLACK_WIN_PERCENT + 1, blackAccPercent)

        move.insert(WHITE_WIN_PERCENT + 1, whiteAccPercent)


def calcGameAccPercents(moves: list):
    whiteAccPercentSum = 0
    num_white_moves = 0
    blackAccPercentSum = 0    
    num_black_moves = 0

    WHITE_ACC_PERCENT = 5
    BLACK_ACC_PERCENT = 10    
    for move in moves:
        whiteAccPercentSum += move[WHITE_ACC_PERCENT]
        num_white_moves += 1

        if len(move) > WHITE_ACC_PERCENT + 1:
            blackAccPercentSum += move[BLACK_ACC_PERCENT]
            num_black_moves += 1

    return \
        round(whiteAccPercentSum / num_white_moves, 2), round(blackAccPercentSum / num_black_moves, 2)

def calcGameELOs(tagPairs: list, whiteGameAccPercent: float, blackGameAccPercent: float):
    whiteELO = -1
    blackELO = -1
    whiteELOFound = False
    blackELOFound = False
    
    KEY = 0
    VAL = 1
    for pair in tagPairs:
        if whiteELOFound and blackELOFound:
            break

        if pair[KEY] == "WhiteElo":
            whiteELO = pair[VAL]
        elif pair[KEY] == "BlackElo":
            blackELO = pair[VAL]

    return \
        round(whiteELO * (whiteGameAccPercent / 100)), round(blackELO * (blackGameAccPercent / 100))


#def calcCentipawnChanges(moves: list):
#    WHITE_CENTIPAWNS = ...
#    BLACK_CENTIPAWNS = ...
#
#    prevCentipawns = 0
#    for x in range(len(moves)):
#        whiteCentipawnChange = moves[x][WHITE_CENTIPAWNS] - (-1 * prevCentipawns)
#        prevCentipawns = moves[x][WHITE_CENTIPAWNS]
#
#        if len(moves[x]) > WHITE_CENTIPAWNS + 1:
#            blackCentipawnChange = moves[x][BLACK_CENTIPAWNS] - (-1 * prevCentipawns)
#            prevCentipawns = moves[x][BLACK_CENTIPAWNS]
#
#            moves[x].insert(BLACK_CENTIPAWNS + 1, blackCentipawnChange)
#        
#        moves[x].insert(WHITE_CENTIPAWNS + 1, whiteCentipawnChange)
