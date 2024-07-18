import React, { useState, createContext } from "react";

export const statsContext = createContext();

export function StatsContextProvider(props) {
    const [ stats, setStats ] = useState({});

    return(
        <statsContext.Provider value = {{ stats, setStats }}>
            { props.children }
        </statsContext.Provider>
    );
};
