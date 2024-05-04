

from paDefs import *
import math


def clamp(x, minX, maxX):
    return max(min(x, maxX), minX)


def calcCntpwnEvals(halfmoves: list):
    global stockfish

    cntpwnEvals = []

    board = chess.Board()
    for x in range(len(halfmoves)):        
        halfmoveLan = str(board.push_san(halfmoves[x]))
        stockfish.set_fen_position(board.fen())
        cntpwnEval = list(stockfish.get_evaluation().values())[1]

        cntpwnEvals.append(cntpwnEval if x % 2 == 0 else -cntpwnEval)

    return cntpwnEvals

def calcWinPcnts(cntpwnEvals: list):
    winPcnts = []

    for cntpwnEval in cntpwnEvals:
        winPcnt = round(50 + 50 * (2 / (1 + math.exp(-0.00368208 * cntpwnEval)) - 1), 2)
        winPcnts.append(winPcnt)

    return winPcnts      

def calcHalfmoveAccs(winPcnts: list):
    halfmoveAccs = []

    prevWinPcnt = 50.00
    for winPcnt in winPcnts:
        halfmoveAccRaw = round(103.1668 * math.exp(-0.04354 * ((100 - prevWinPcnt) - winPcnt)) - 3.1669, 2)
        halfmoveAcc = clamp(halfmoveAccRaw, 0, 100)
        halfmoveAccs.append(halfmoveAcc)

        prevWinPcnt = winPcnt

    return halfmoveAccs


def calcGameAccs(halfmoveAccs: list):
    whiteAccSum = 0
    blackAccSum = 0
    whiteHalfmoveSum = 0    
    blackHalfmoveSum = 0
   
    for x in range(len(halfmoveAccs)):
        if x % 2 == 0: # 0: white halfmove, # 1: black halfmove
            whiteAccSum += halfmoveAccs[x]
            whiteHalfmoveSum += 1
        else:
            blackAccSum += halfmoveAccs[x]
            blackHalfmoveSum += 1

    return round(whiteAccSum / whiteHalfmoveSum, 2), round(blackAccSum / blackHalfmoveSum, 2)

def calcGameELOs(whiteElo: int, blackElo: int, whiteGameAcc: float, blackGameAcc: float):    
    return round(whiteElo * (whiteGameAcc / 100)), round(blackElo * (blackGameAcc / 100))
