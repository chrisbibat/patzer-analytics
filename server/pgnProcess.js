import * as fs from "fs";
import * as path from "path";
import * as readln from "readline";

export const pgnSplit = async(dirPath, filename) => {
    try {
        await fs.promises.mkdir(dirPath + path.basename(filename, path.extname(filename)));
    } catch(err) {
        console.log(err);
        return 0;
    }

    const fileInStream = readln.createInterface({
        input: fs.createReadStream(dirPath + filename),
        crlfDelay: Infinity
    });
    
    var buf = "";
    var fileId = 0;
    var sectionsParsed = 0;
    for await(const line of fileInStream) {
        if(buf == "") {
            if(line == "") {
                continue;
            } else {
                buf += line + "\n";
            }           
        } else {
            if(line == "") {
                sectionsParsed += 1;
                buf += "\n"
                if(sectionsParsed == 2) {
                    const fileOutStream = fs.createWriteStream(
                        dirPath + path.basename(filename, path.extname(filename)) + "/" +
                        path.basename(filename, path.extname(filename)) + "_" + fileId.toString() + path.extname(filename)
                    );
                    fileOutStream.write(buf);
                    fileOutStream.end();

                    buf = "";
                    fileId += 1;
                    sectionsParsed = 0;
                }
            } else {
                buf += line + "\n";
            }
        }
    }

    return fileId + 1;
};
