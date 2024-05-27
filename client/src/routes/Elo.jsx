import React, {useState, useEffect} from "react";

const Elo = (props) => {
    const [data, setData] = useState({});

    const fetchData = async () => {
        try {
            const res = await fetch("http://localhost:3000/api/v1/elo");
            const resObj = await res.json();
            setData(resObj.data.games);
        } catch(err) {
            console.log(err);
        }
    };

    useEffect(() => {        
        fetchData();
    }, []);

    if(!data[0]) {
        return <div>Loading...</div>
    }

    return(
        <div>
            <h1>Overview for {data[0].player}</h1>
            <p>Performance ELO: {data[0].colorelo}</p>
        </div>
    );
};

export default Elo;