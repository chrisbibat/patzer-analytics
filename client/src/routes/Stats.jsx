import React, { useEffect, useContext } from "react";
import { useParams } from "react-router-dom";

import StatsApi from "../api/StatsApi";
import { statsContext } from "../context/StatsContext";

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
    const { data, setData } = useContext(statsContext);
    
    async function fetchData() {
        try {
            const res = await StatsApi.get("/" + user);
            setData(res.data.data)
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
            <div class="container">
                <div class="row">
                    <div class="col">
                        <Bar options={barChartOptions} data={barChartData}/>
                    </div>
                    <div class="col">
                        <Bar options={barChartOptions} data={barChartData}/>
                    </div>
                </div>
            </div>
            <p>ELO as White: { data.perf_elo_as_white }</p>
            <p>ELO as Black: { data.perf_elo_as_black }</p>
        </div>
    );
};

export default Stats;
