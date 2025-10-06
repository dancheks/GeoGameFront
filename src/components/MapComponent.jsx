// src/components/MapComponent.jsx
import { MapContainer, TileLayer, Marker, Circle, useMapEvents, useMap } from 'react-leaflet';
import { Icon, latLngBounds, DivIcon } from 'leaflet';
import { useEffect } from 'react';
import 'leaflet/dist/leaflet.css';
import './MapComponent.css';

const bounceIcon = new DivIcon({
    className: 'bounce-marker',
    iconSize: [25, 41],
    iconAnchor: [12, 41], // остриё маркера
});

const correctIcon = new Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
    iconRetinaUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green-2x.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

function LocationMarker({ onLocationSelect, disabled }) {
    useMapEvents({
        click(e) {
            if (!disabled) onLocationSelect(e.latlng);
        },
    });
    return null;
}

function FitToBoundsOnUpdate({ userLocation, correctLocation, shouldFit }) {
    const map = useMap();
    useEffect(() => {
        if (!shouldFit || !userLocation || !correctLocation) return;
        const bounds = latLngBounds([
            [userLocation.lat, userLocation.lng],
            [correctLocation.lat, correctLocation.lng]
        ]);
        map.flyToBounds(bounds, { padding: [50, 50], maxZoom: 12, duration: 1.5 });
    }, [shouldFit, userLocation, correctLocation, map]);
    return null;
}

export default function MapComponent({
                                         userLocation,
                                         onMapClick,
                                         correctLocation = null,
                                         showZones = false,
                                         markerKey = 0 // ← получаем key извне
                                     }) {
    return (
        <MapContainer
            center={[0, 0]}
            zoom={2}
            style={{ height: '500px', width: '100%', borderRadius: '12px' }}
            zoomControl={true}
            scrollWheelZoom={true}
        >
            <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />

            {/* Анимированный маркер игрока */}
            {userLocation && (
                <Marker
                    key={`bounce-${markerKey}`}
                    position={userLocation}
                    icon={bounceIcon}
                />
            )}

            {showZones && correctLocation && (
                <>
                    <Circle center={correctLocation} radius={5 * 111000} fillColor="#FFD700" fillOpacity={0.2} color="#FFA500" weight={1} />
                    <Circle center={correctLocation} radius={2.5 * 111000} fillColor="#32CD32" fillOpacity={0.3} color="#228B22" weight={1} />
                    <Marker position={correctLocation} icon={correctIcon} />
                </>
            )}

            <LocationMarker onLocationSelect={onMapClick} disabled={showZones} />

            {showZones && userLocation && correctLocation && (
                <FitToBoundsOnUpdate
                    userLocation={userLocation}
                    correctLocation={{ lat: correctLocation[0], lng: correctLocation[1] }}
                    shouldFit={showZones}
                />
            )}
        </MapContainer>
    );
}