import sys
import os

from enum import Enum

from typing import TextIO


class tagPairToken(Enum):
    LBRACK = 0
    RBRACK = 1

    SYMBOL = 2
    STRING = 3


def seekSection(pgnFile: TextIO):
    while (line := pgnFile.readline()) == "\n" or line == "":
        if line == "":
            return False
    
    return True


def extractTagPairs(pgnFile: TextIO):
    tagPairs = ""

    while (line := pgnFile.readline()) != "\n":
        tagPairs += line

    return tagPairs        

def tokenizeTagPairs(tagPairs: str):
    tokens = []

    index = 0
    while index < len(tagPairs):
        match tagPairs[index]:
            case "[":
                tokens.append((tagPairToken.LBRACK, "["))
                index += 1
            case "]":
                tokens.append((tagPairToken.RBRACK, "]"))
                index += 1
            case "\"":
                buf = ""
                index += 1

                while tagPairs[index] != "\"":
                    buf += tagPairs[index]
                    index += 1

                tokens.append((tagPairToken.STRING, buf))
                index += 1
            case other:
                if tagPairs[index] == " " or tagPairs[index] == "\n":
                    index += 1

                elif tagPairs[index].isalnum() or tagPairs[index] == "_":
                    buf = ""

                    while tagPairs[index].isalnum() or tagPairs[index] == "_":
                        buf += tagPairs[index]
                        index += 1
                    
                    tokens.append((tagPairToken.SYMBOL, buf))
                    index += 1

    return tokens

def parseTagPairs(tagPairTokens: list[tuple[tagPairToken, str]]):
    if len(tagPairTokens) % 4 != 0:
        return []
    
    tagPairs = []
    
    index = 0
    while index < len(tagPairTokens):
        if tagPairTokens[index][0] != tagPairToken.LBRACK or \
        tagPairTokens[index + 1][0] != tagPairToken.SYMBOL or \
        tagPairTokens[index + 2][0] != tagPairToken.STRING or \
        tagPairTokens[index + 3][0] != tagPairToken.RBRACK:
            return []

        tagPairs.append((tagPairTokens[index + 1][1], tagPairTokens[index + 2][1]))
        index += 4

    return tagPairs
        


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

    tagPairString = extractTagPairs(inFile)
    tagPairTokens = tokenizeTagPairs(tagPairString)
    tagPairs = parseTagPairs(tagPairTokens)

    inFile.close()


if __name__ == "__main__":
    main()