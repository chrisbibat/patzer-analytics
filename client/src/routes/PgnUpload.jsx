import React, {useContext, useState} from "react";
import PgnUploadApi from "../api/PgnUploadApi";
import { PgnUploadContext } from "../context/PgnUploadContext";

const PgnUpload = (props) => {
    const {file, setFile} = useContext(PgnUploadContext);
    const [uploadComplete, setUploadComplete] = useState(false);

    const handleFile = (event) => {
        setFile(event.target.files[0]);
    };

    const handleUpload = () => {
        if(!file) {
            return
        }

        const fileForm = new FormData();
        fileForm.append("file", file, file.name);

        try {
            PgnUploadApi.post("/", fileForm);
        } catch(err) {
            console.log(err);
        }
        setUploadComplete(true);
    }

    return(
        <div>
            <h1>Upload PGN File</h1>
            <input onChange={handleFile} type="file" name="file"/>
            <br></br>
            <br></br>
            <button onClick={handleUpload}>Upload</button>
            {uploadComplete && <p>Upload Complete</p>}
        </div>
    );
};

export default PgnUpload;