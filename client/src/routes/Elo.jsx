import React, {useEffect, useContext} from "react";
import EloApi from "../api/EloApi";
import { EloContext } from "../context/EloContext";

const Elo = (props) => {
    const {elo, setElo} = useContext(EloContext);

    const fetchData = async () => {
        try {
            const res = await EloApi.get("/");
            setElo(res.data.data);
        } catch(err) {
            console.log(err);
        }
    };

    useEffect(() => {        
        fetchData();
    }, []);

    if(!elo[0]) {
        return <div>Loading...</div>
    }

    return(
        <div>
            <h1>Overview for {elo[0].player}</h1>
            <p>Performance ELO: {elo[0].colorelo}</p>
        </div>
    );
};

export default Elo;