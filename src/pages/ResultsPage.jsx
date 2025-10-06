// src/pages/ResultsPage.jsx
import { useLocation, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import { Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './ResultsPage.css'; // отдельный CSS (опционально)

// Иконки
const userIcon = new Icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

const correctIcon = new Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
    iconRetinaUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green-2x.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

function FitToBounds({ userPos, correctPos }) {
    const map = useMap();

    // Рассчитываем границы с отступом
    const bounds = [
        [Math.min(userPos[0], correctPos[0]), Math.min(userPos[1], correctPos[1])],
        [Math.max(userPos[0], correctPos[0]), Math.max(userPos[1], correctPos[1])]
    ];

    // Добавляем "отступ" — расширяем границы на 10% по каждой стороне
    const latDiff = bounds[1][0] - bounds[0][0];
    const lngDiff = bounds[1][1] - bounds[0][1];
    const padding = 0.1; // 10%

    const paddedBounds = [
        [bounds[0][0] - latDiff * padding, bounds[0][1] - lngDiff * padding],
        [bounds[1][0] + latDiff * padding, bounds[1][1] + lngDiff * padding]
    ];

    map.fitBounds(paddedBounds, {
        padding: [50, 50], // дополнительно пикселей от краёв
        maxZoom: 12
    });

    return null;
}

// Функция для центрирования между двумя точками
function getCenter(lat1, lng1, lat2, lng2) {
    return [(lat1 + lat2) / 2, (lng1 + lng2) / 2];
}

// Функция для определения zoom по расстоянию
function getZoomLevel(distanceKm) {
    if (distanceKm < 10) return 12;
    if (distanceKm < 50) return 10;
    if (distanceKm < 200) return 8;
    if (distanceKm < 1000) return 6;
    return 4;
}

export default function ResultsPage() {
    const location = useLocation();
    const navigate = useNavigate();
    const { totalScore, answers } = location.state || { totalScore: 0, answers: [] };

    if (!answers.length) {
        return (
            <div style={{ textAlign: 'center', padding: '40px' }}>
                <p>Нет данных.</p>
                <button className="home-btn" onClick={() => navigate('/')}>
                    На главную
                </button>
            </div>
        );
    }

    return (
        <div className="results-page">
            <h1>Игра завершена!</h1>
            <div className="final-score">Ваш счёт: <strong>{totalScore}</strong></div>

            <div className="answers-list">
                {answers.map((ans, idx) => {
                    const center = getCenter(
                        ans.userLat,
                        ans.userLng,
                        ans.revealedLat,
                        ans.revealedLng
                    );
                    const zoom = getZoomLevel(ans.distanceKm || 1000);

                    return (
                        <div key={idx} className="answer-item">
                            <h3>{ans.question.name}</h3>
                            <p><strong>Подсказка:</strong> {ans.question.hint}</p>
                            <p><strong>Ваш ответ:</strong> ({ans.userLat.toFixed(4)}, {ans.userLng.toFixed(4)})</p>
                            <p><strong>Правильный ответ:</strong> ({ans.revealedLat.toFixed(4)}, {ans.revealedLng.toFixed(4)})</p>
                            <p><strong>Очки:</strong> {ans.score}</p>
                            {ans.distanceKm !== undefined && (
                                <p><strong>Расстояние:</strong> {ans.distanceKm} км</p>
                            )}

                            <div className="mini-map">
                                <MapContainer
                                    style={{ height: '250px', width: '100%' }}
                                    dragging={false}
                                    touchZoom={false}
                                    scrollWheelZoom={false}
                                    doubleClickZoom={false}
                                    boxZoom={false}
                                    keyboard={false}
                                    zoomControl={false}
                                >
                                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                                    <Marker position={[ans.userLat, ans.userLng]} icon={userIcon} />
                                    <Marker position={[ans.revealedLat, ans.revealedLng]} icon={correctIcon} />
                                    <FitToBounds
                                        userPos={[ans.userLat, ans.userLng]}
                                        correctPos={[ans.revealedLat, ans.revealedLng]}
                                    />
                                </MapContainer>
                            </div>
                        </div>
                    );
                })}
            </div>

            <button className="home-btn" onClick={() => navigate('/')}>
                На главную
            </button>
        </div>
    );
}