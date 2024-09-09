import React, { useEffect, useContext } from "react";
import { useParams, useSearchParams } from "react-router-dom";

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
    //const { query } = useSearchParams();
    const { data, setData } = useContext(statsContext);
    
    async function fetchData() {
        try {
            const res = await StatsApi.get("/" + user +
                "?opening=Sicilian+Defense" 
            );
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
        },
        aspectRatio: 1,
        scales: {
            y: {
                type: "linear",
                beginAtZero: false,
                ticks: {
                    precision: 0
                },
                grace: "10%"
            }
        }
    };

    return(
        <div class="container-fluid p-3">
            <div class="row">
                <div class="col">
                    <h1>Overview for { user }</h1>
                </div>
            </div>
            <div class="row ps-5 pt-3">
                <div class="col-4">
                    <Bar options={barChartOptions} data={barChartData}/>
                </div>
            </div>
        </div>
    );
};

export default Stats;
