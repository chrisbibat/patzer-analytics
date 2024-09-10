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
                grace: "20%"
            }
        }
    };

    return(
        <div class="container-fluid p-4">
            <div class="row">
                <div class="col">
                    <h1>Overview for { user }</h1>
                </div>
            </div>

            <ul class="nav nav-tabs" id="myTab">
                <li class="nav-item">
                    <button class="nav-link active" id="home-tab" data-bs-toggle="tab" data-bs-target="#home-tab-pane" type="button">Color</button>
                </li>
                <li class="nav-item">
                    <button class="nav-link" id="profile-tab" data-bs-toggle="tab" data-bs-target="#profile-tab-pane" type="button">Opening</button>
                </li>
                <li class="nav-item">
                    <button class="nav-link" id="contact-tab" data-bs-toggle="tab" data-bs-target="#contact-tab-pane" type="button">Phase</button>
                </li>
            </ul>
            <div class="tab-content" id="myTabContent">
                <div class="tab-pane fade show active" id="home-tab-pane" role="tabpanel" tabindex="0">
                <div class="row">
                    <div class="col-4">
                        <Bar options={barChartOptions} data={barChartData}/>
                    </div>
                </div>  
                </div>
                <div class="tab-pane fade" id="profile-tab-pane" role="tabpanel" tabindex="0">Opening</div>
                <div class="tab-pane fade" id="contact-tab-pane" role="tabpanel" tabindex="0">Phase</div>
            </div>
        </div>
    );
};

export default Stats;
