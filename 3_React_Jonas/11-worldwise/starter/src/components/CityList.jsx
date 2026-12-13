import React from 'react'
import styles from './CityList.module.css'
import Spinner from './Spinner'
import { Link } from 'react-router-dom'
import CityItem from './CityItem'
import Message from './Message'
import { useCities } from '../contexts/CitiesContext'

export default function CityList() {

    const { isLoading, cities } = useCities();
    if (isLoading) return <Spinner />

    if (!cities.length) return <Message message={"Add your first city by clicking on a city on the map"} />

    return (
        <ul className={styles.cityList}>
            {cities.map((city) => {
                return (
                    <CityItem key={city.id} city={city} />
                )
            })}
        </ul>
    )
}
