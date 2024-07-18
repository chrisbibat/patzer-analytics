import React, { useContext, useState } from "react";
import { useParams } from "react-router-dom";

import StatsApi from "../api/StatsApi";
import { statsContext } from "../context/StatsContext";


function Stats(props) {
    const { user } = useParams();
    const { stats, setStats } = useContext(statsContext);
    
    async function fetchData() {
        try {
            const res = await StatsApi.get("/" + user);
            console.log(await res.json());
        } catch(err) {
            console.log(err);
        }
    }

    return(
        <div>
            <h1>Overview for { user }</h1>
            <p>data here</p>
        </div>
    );
};

export default Stats;
