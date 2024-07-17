import React, { useState, createContext } from "react";

export const PgnUploadContext = createContext();

export function PgnUploadContextProvider(props) {
    const [ file, setFile ] = useState({});

    return(
        <PgnUploadContext.Provider value = {{ file, setFile }}>
            { props.children }
        </PgnUploadContext.Provider>
    );
};
