import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";

//import StatsApi from "../api/StatsApi";
//import { statsContext } from "../context/StatsContext";


function Stats(props) {
    const { user } = useParams();
    const [ data, setData ] = useState({});
    
    async function fetchData() {
        try {
            const res = await fetch("http://localhost:3000/api/v1/stats/" + user);
            const resObj = await res.json();
            setData(resObj.data);
        } catch(err) {
            console.log(err);
        }
    }

    useEffect(() => {        
        fetchData();
    }, []);

    if(!data) {
        return <div>Loading...</div>
    }

    return(
        <div>
            <h1>Overview for { user }</h1>
            <p>ELO as White { data.perf_elo_as_white }</p>
            <p>ELO as Black { data.perf_elo_as_black }</p>
        </div>
    );
};

export default Stats;
