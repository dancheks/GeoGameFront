// client/src/pages/GamePage.jsx
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import MapComponent from '../components/MapComponent';
import './GamePage.css';

export default function GamePage() {
    const [questions, setQuestions] = useState([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [userLocation, setUserLocation] = useState(null);
    const [result, setResult] = useState(null);
    const [totalScore, setTotalScore] = useState(0);
    const [answers, setAnswers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showNext, setShowNext] = useState(false);

    // Таймер
    const [timeLeft, setTimeLeft] = useState(60);
    const [timerWidth, setTimerWidth] = useState(100); // ширина в процентах
    const intervalRef = useRef(null);
    const startTimeRef = useRef(null);
    const navigate = useNavigate();
    const [markerKey, setMarkerKey] = useState(0);

    // Загрузка вопросов
    useEffect(() => {
        fetch('/questions')
            .then(res => res.json())
            .then(data => {
                if (data.length === 0) {
                    alert('Нет вопросов в базе!');
                    navigate('/');
                    return;
                }
                setQuestions(data);
                setLoading(false);
            })
            .catch(err => {
                console.error('Ошибка загрузки вопросов:', err);
                alert('Не удалось загрузить вопросы');
                navigate('/');
            });
    }, [navigate]);

    // Запуск таймера при новом вопросе
    useEffect(() => {
        if (loading || result) return;

        // Сброс
        setTimeLeft(60);
        setTimerWidth(100);
        if (intervalRef.current) clearInterval(intervalRef.current);

        const startTime = Date.now();
        startTimeRef.current = startTime;

        intervalRef.current = setInterval(() => {
            const elapsed = (Date.now() - startTime) / 1000; // секунды
            const newTimeLeft = Math.max(0, 60 - elapsed);
            const newWidth = (newTimeLeft / 60) * 100;

            setTimeLeft(Math.ceil(newTimeLeft));
            setTimerWidth(newWidth);

            if (newTimeLeft <= 0) {
                clearInterval(intervalRef.current);
                handleTimeUp();
            }
        }, 50); // обновляем каждые 50 мс → плавно!

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [currentQuestionIndex, loading, result]);

    const handleTimeUp = () => {
        const currentQuestion = questions[currentQuestionIndex];
        setAnswers(prev => [
            ...prev,
            {
                question: currentQuestion,
                userLat: 0,
                userLng: 0,
                score: 0,
                revealedLat: 0,
                revealedLng: 0,
                distanceKm: null,
            }
        ]);
        setResult({ score: 0, revealedLat: 0, revealedLng: 0 });
        setTotalScore(prev => prev + 0);
        setShowNext(true);
    };

    const handleMapClick = (latlng) => {
        if (result) return;
        setUserLocation(latlng);
        setMarkerKey(prev => prev + 1); // ← триггер анимации
    };

    const handleSubmit = async () => {
        if (!userLocation) {
            alert('Сначала выберите точку на карте!');
            return;
        }

        // Останавливаем таймер
        if (intervalRef.current) clearInterval(intervalRef.current);

        const currentQuestion = questions[currentQuestionIndex];
        const response = await fetch('/check-answer', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                questionId: currentQuestion.id,
                userLat: userLocation.lat,
                userLng: userLocation.lng,
            }),
        });

        const data = await response.json();
        setResult(data);
        setTotalScore(prev => prev + data.score);

        setAnswers(prev => [
            ...prev,
            {
                question: currentQuestion,
                userLat: userLocation.lat,
                userLng: userLocation.lng,
                score: data.score,
                revealedLat: data.revealedLat,
                revealedLng: data.revealedLng,
                distanceKm: data.distanceKm,
            }
        ]);

        setShowNext(true);
    };

    const handleNext = () => {
        if (currentQuestionIndex + 1 < questions.length) {
            setCurrentQuestionIndex(prev => prev + 1);
            setUserLocation(null);
            setResult(null);
            setShowNext(false);
        } else {
            navigate('/results', { state: { totalScore, answers } });
        }
    };

    if (loading) {
        return <div className="loading">Загрузка вопросов...</div>;
    }

    const currentQuestion = questions[currentQuestionIndex];

    return (
        <div className="game-page">
            <div className="game-header">
                <h2>{currentQuestion.name}</h2>
                <p>{currentQuestion.hint}</p>
                <div className="score">Очки: {totalScore}</div>

                {/* Таймер с плавной полоской */}
                <div className="timer-container">
                    <div
                        className="timer-bar"
                        style={{ width: `${timerWidth}%` }}
                    ></div>
                    <div className="timer-text">
                        {Math.ceil(timeLeft)} сек
                    </div>
                </div>
            </div>

            <MapComponent
                key={currentQuestionIndex}
                userLocation={userLocation}
                onMapClick={handleMapClick}
                correctLocation={result ? [result.revealedLat, result.revealedLng] : null}
                showZones={!!result}
                markerKey={markerKey} // ← передаём key
            />

            <div className="controls">
                {!result && (
                    <button className="submit-btn" onClick={handleSubmit}>
                        Ответить
                    </button>
                )}

                {showNext && (
                    <>
                        <div className="result-message">
                            {result.score === 100 ? '✅ Зелёная зона! +100' :
                                result.score === 50 ? '🟡 Жёлтая зона! +50' :
                                    '❌ Время вышло! 0 очков'}
                            {result.distanceKm !== undefined && result.distanceKm !== null && (
                                <div>Ошибка: {result.distanceKm} км</div>
                            )}
                        </div>
                        <button className="next-btn" onClick={handleNext}>
                            {currentQuestionIndex + 1 < questions.length ? 'Следующий' : 'Завершить'}
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}