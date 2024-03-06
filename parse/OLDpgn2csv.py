import sys
import os

import csv
import math

#csvWriter = csv.writer(outFile)
#
    #for game in games:
    #    for tagPair in game[TAG_PAIRS]:
    #        csvWriter.writerow(tagPair)
#
    #    csvWriter.writerow([])  
#
    #    for move in game[MOVETEXT]:
    #        csvWriter.writerow(move)
#
    #    csvWriter.writerow([])
    #    csvWriter.writerow([])

def parseTagPair(line: str):
    key = ""
    val = ""

    idx = 1

    while line[idx] != " ":
        key += line[idx]
        idx += 1
    idx += 2   

    while line[idx] != "\"":
        val += line[idx]
        idx += 1
    idx += 1      

    return key, val


# expects specific movetext format
def parseMovetext(movetext: str):
    moveList = []

    idx = 0
    nextMove = 1
    buf = ""

    while True:
        move = []
        while movetext[idx] != " " and movetext[idx] != "\n":
            buf += movetext[idx]
            idx += 1
        idx += 1

        if buf[len(buf) - 1] != ".":
            break

        move.append(nextMove)
        buf = ""

        while movetext[idx] != " ":
            buf += movetext[idx]
            idx += 1
        idx += 1

        move.append(buf)
        buf = ""

        while movetext[idx].isdigit() == False and movetext[idx] != "-":
            idx += 1

        while movetext[idx] != "]":
            buf += movetext[idx]
            idx += 1
        idx += 1

        move.append(float(buf))
        buf = ""

        while movetext[idx].isdigit() == False:
            idx += 1

        while movetext[idx] != " " and movetext[idx] != "\n":
            buf += movetext[idx]
            idx += 1
        idx += 1

        if buf[len(buf) - 1] != ".":
            moveList.append(move)
            break
        buf = ""

        while movetext[idx].isalpha() == False:
            idx += 1

        while movetext[idx] != " ":
            buf += movetext[idx]
            idx += 1
        idx += 1

        move.append(buf)
        buf = ""

        while movetext[idx].isdigit() == False and movetext[idx] != "-":
            idx += 1

        while movetext[idx] != "]":
            buf += movetext[idx]
            idx += 1
        idx += 1

        move.append(float(buf))
        buf = ""

        while movetext[idx].isdigit() == False:
            idx += 1

        moveList.append(move)
        nextMove += 1

    return moveList


def calcCentipawnDiffs(moveList: list):
    prevEval = 0.0
    for move in moveList:
        whiteEval = move[2]
        move.insert(3, round(100 * (float(whiteEval) - prevEval)))

        if len(move) == 4:
            break

        blackEval = move[5]
        move.insert(6, round(100 * (float(whiteEval) - float(blackEval))))
        prevEval = float(blackEval)

def calcWinPercentages(moveList: list):
    for move in moveList:
        whiteCentipawns = float(move[2]) * 100
        move.insert(4, round(50 + 50 * (2 / (1 + math.exp(-0.00368208 * whiteCentipawns)) - 1), 2))

        if len(move) == 5:
            break

        blackCentipawns = float(move[6]) * -100
        move.insert(8, round(50 + 50 * (2 / (1 + math.exp(-0.00368208 * blackCentipawns)) - 1), 2))

def calcWinPercentDiffs(moveList: list):
    prevWinPercent = 50
    for move in moveList:
        whiteWinPercent = float(move[4])
        move.insert(5, round(whiteWinPercent - (100 - prevWinPercent), 2))

        if len(move) == 6:
            break

        blackWinPercent = float(move[9])
        move.insert(10, round(blackWinPercent - (100 - whiteWinPercent), 2))
        prevWinPercent = blackWinPercent

    # pad hack
    for move in moveList:
        move.insert(6, "")


def main():
    # parses at most 1 file (script name is sys.argv[0])
    filePath = sys.argv[1]
    filePathTail = os.path.basename(filePath).split(".", 2)

    fileName = filePathTail[0]
    fileExt = filePathTail[1]

    # warn if file extension is not "pgn"
    if fileExt != "pgn":
        sys.stderr.write(fileName + " does not have the PGN file extension. Proceeding...\n")
    
    try:
        inFile = open(filePath, "r")
    except FileNotFoundError:
        sys.stderr.write("File not found. Exiting...\n")
        sys.exit(1)

    try:
        outFile = open(fileName + ".csv", "w", newline="")
    except IOError as err:
        sys.stderr.write(err + "\n" + "Exiting...\n")
        sys.exit(1)
        
    csvWriter = csv.writer(outFile)

    while (line := inFile.readline()) != "":

        # parse tag pairs and write to CSV file
        while (line := inFile.readline()) != "\n":
            key, val = parseTagPair(line)

            if len(key) == 0 or len(val) == 0:
                sys.stderr.write("Error parsing tag pair from the following line: " + line + "Exiting...\n")
                sys.exit(1)
            csvWriter.writerow([key, val])
        csvWriter.writerow([])

        # parse movetext and write to CSV file
        movetext = inFile.readline()
        moveList = parseMovetext(movetext)
        calcCentipawnDiffs(moveList)
        calcWinPercentages(moveList)
        calcWinPercentDiffs(moveList)

        # write headers
        csvWriter.writerow(["Move Number", " White Move", "Eval", "Wht. Centipawn Change", "Wht. Win Percent", "Wht. Win Percent Change", "",
            "Black Move", "Eval", "Blk. Centipawn Change", "Blk. Win Percent", "Blk. Win Percent Change"])

        for x in moveList:
            csvWriter.writerow(x)

        csvWriter.writerow([])
        csvWriter.writerow([])

        # advance to next game
        while (line := inFile.readline()) != "\n" and line != "":
            inFile.readline()

    outFile.close()
    inFile.close()         


if __name__ == "__main__":
    main()