import { useNavigate, useSearchParams } from 'react-router-dom';
import styles from './Map.module.css'
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvent, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useState } from 'react';
import { useCities } from '../contexts/CitiesContext';
import { useGeolocation } from '../hooks/useGeoLocation';
import Button from './Button';
import { useURLPosition } from '../hooks/useURLPosition';

function Map() {

    const navigate = useNavigate();
    const { cities } = useCities();

    const [mapPosition, setMapPosition] = useState([0, 0]);

    const { isLoading: isGeolocationLoading, position: geolocationPosition, getPosition } = useGeolocation();

    const { lat, lng } = useURLPosition()

    useEffect(() => {
        if (lat && lng) {
            setMapPosition([lat, lng])
        }
    }, [lat, lng])


    useEffect(() => {
        if (geolocationPosition) {
            setMapPosition([geolocationPosition.lat, geolocationPosition.lng])
        }
    }, [geolocationPosition])

    return (
        <div className={styles.mapContainer}>
            {!geolocationPosition && (
                <Button type="position" onClick={getPosition} disabled={isGeolocationLoading}>
                    {isGeolocationLoading ? "Loading..." : "Get Current Position"}
                </Button>
            )}
            <MapContainer center={mapPosition} zoom={6} scrollWheelZoom={true} className={styles.map}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png"
                />
                {cities.map(city => (
                    <Marker position={[city.position.lat, city.position.lng]} key={city.id}>
                        <Popup>
                            <span>{city.notes}</span>
                        </Popup>
                    </Marker>
                ))}
                <ChangePosition mapPosition={mapPosition} />
                <DetectClick />
            </MapContainer>
        </div>
    )
}

const ChangePosition = ({ mapPosition }) => {
    const map = useMap();
    map.setView(mapPosition);
    return null
}


const DetectClick = () => {
    const navigate = useNavigate();
    useMapEvents({
        click: e => {
            navigate(`form?lat=${e.latlng.lat}&lng=${e.latlng.lng}`)
        }
    })
}


export default Map
