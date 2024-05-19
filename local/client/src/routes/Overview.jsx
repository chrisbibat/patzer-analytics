import React, {useState, useEffect} from "react";

const Overview = (props) => {
    const [data, setData] = useState([]);

    const fetchData = async () => {
        try {
            const res = await fetch("http://localhost:3000/api/v1/games");
            const resObj = await res.json();
            setData(resObj.data.games);
        } catch(err) {
            console.log(err);
        }
    };

    useEffect(() => {        
        fetchData();
    }, []);

    return(
        <div>
            <h1>Overview</h1>
        </div>
    );
};

export default Overview;