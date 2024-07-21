import React, { useState, createContext } from "react";

export const statsContext = createContext();

export function StatsContextProvider(props) {
    const [ data, setData ] = useState("");

    return(
        <statsContext.Provider value = {{ data, setData }}>
            { props.children }
        </statsContext.Provider>
    );
};
