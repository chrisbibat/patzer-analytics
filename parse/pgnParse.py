import sys
import os

from typing import TextIO
import re

# Single tag pair
tagPairRegex = re.compile(r"\[([A-Za-z_]+) \"(.+)\"\]")


def seekSection(pgnFile: TextIO):
    while (line := pgnFile.readline()) == "\n" or line == "":
        if line == "":
            return False
    
    return True

def extractSection(pgnFile: TextIO):
    section = ""

    while (line := pgnFile.readline()) != "\n":
        section += line

    return section


def parseTagPairs(tagPairsStr: str):    
    return tagPairRegex.findall(tagPairsStr)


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

    seekSection(inFile)

    tagPairsStr = extractSection(inFile)
    tagPairs = parseTagPairs(tagPairsStr)

    inFile.close()


if __name__ == "__main__":
    main()