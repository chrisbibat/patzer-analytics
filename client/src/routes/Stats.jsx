import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";

//import StatsApi from "../api/StatsApi";
//import { statsContext } from "../context/StatsContext";

import { Bar } from "react-chartjs-2";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
} from "chart.js"

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);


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

    const barChartData = {
        labels: [
            "White",
            "Black"
        ],
        datasets: [
            {
                labels: [],
                data: [data.perf_elo_as_white, data.perf_elo_as_black],
                backgroundColor: [
                    "rgb(255, 255, 255)",
                    "rgb(0, 0, 0)"
                ],
                borderColor: [
                    "rgb(0, 0, 0)",
                    "rgb(255, 255, 255)"
                ],
                borderWidth: 3
            }
        ]
    };

    const barChartOptions = {
        plugins: {
            legend: {
                display: false
            }
        }
    };

    return(
        <div>
            <h1>Overview for { user }</h1>
            <br></br>
            <h3>Performance ELO</h3>
            <Bar options={barChartOptions} data={barChartData} />
            <p>ELO as White: { data.perf_elo_as_white }</p>
            <p>ELO as Black: { data.perf_elo_as_black }</p>
        </div>
    );
};

export default Stats;
