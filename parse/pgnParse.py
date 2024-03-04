import sys
import os

from typing import TextIO
from typing import Pattern

import re


# Single tag pair
tagPairRegex = re.compile(r"\[([A-Za-z_]+) \"(.+)\"\]")

# Single SAN move with Stockfish evaluation and no comments
evalMoveRegex = re.compile(r"(\d+\.{1,3}) (O-O(?:-O)?|[NBRQK]?[a-h]?[1-8]?x?[a-h]?[1-8]?(?:\+|#)?) \{ \[%eval (\d+\.\d+)\] \}")


def peekLine(file: TextIO):
    pos = file.tell()
    line = file.readline()

    file.seek(pos)
    return line

def nextSection(pgnFile: TextIO):
    section = ""

    while peekLine(pgnFile) == "\n":
        pgnFile.readline()

    while (line := pgnFile.readline()) != "\n" and line != "":
        section += line

    return section


def parseSection(section: bytes, regex: Pattern[str]):    
    return regex.findall(section)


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

    while (section := nextSection(inFile)) != "":
        tagPairs = parseSection(section, tagPairRegex)

        section = nextSection(inFile)
        movetext = parseSection(section, evalMoveRegex)

    inFile.close()


if __name__ == "__main__":
    main()