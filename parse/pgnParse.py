# PGN file resources:
# https://en.wikipedia.org/wiki/Portable_Game_Notation
# http://www.saremba.de/chessgml/standards/pgn/pgn-complete.htm


import sys
import os

from typing import TextIO
from typing import Pattern

import re


# Single tag pair
tagPairRegex = re.compile(r"\[([A-Za-z_]+) \"(.+)\"\]")

# Single SAN move with Stockfish evaluation and no comments
evalMoveRegex = re.compile(r"(\d+\.{1,3}) (O-O(?:-O)?|[NBRQK]?[a-h]?[1-8]?x?[a-h]?[1-8]?(?:\+|#)?) \{ \[%eval (-?\d+\.\d+)\] \}")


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


def parseSection(section: str, regex: Pattern[str]):
    sectionGroups = regex.findall(section)

    # Convert groups from immulable tuples to mutable lists
    for x in range(len(sectionGroups)):
        sectionGroups[x] = list(sectionGroups[x])

    return sectionGroups
