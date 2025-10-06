// src/pages/ClassicGamePage.jsx
import { useGameLogic } from '../hooks/useGameLogic';
import MapComponent from '../components/MapComponent';
import './GamePage.css'; // можно оставить общий CSS

export default function ClassicGamePage() {
    const {
        questions,
        currentQuestionIndex,
        userLocation,
        result,
        totalScore,
        loading,
        showNext,
        timeLeft,
        timerWidth,
        markerKey,
        handleMapClick,
        handleSubmit,
        handleNext,
    } = useGameLogic({
        mode: 'classic',
        timePerQuestion: 60,
    });

    if (loading) {
        return <div className="loading">Загрузка вопросов...</div>;
    }

    const currentQuestion = questions[currentQuestionIndex];
    const questionNumber = currentQuestionIndex + 1;
    const totalQuestions = questions.length;

    return (
        <div className="game-page-wrapper">

        <div className="game-page">
            <div className="mode-badge">
                Класический
            </div>
            <div className="game-header">
                <h2>{currentQuestion.name}</h2>
                <div className="question-counter">
                    {questionNumber} / {totalQuestions}
                </div>
                <p>{currentQuestion.hint}</p>

                <div className="score">Очки: {totalScore}</div>

            </div>
            <div className="timer-container">
                <div className="timer-bar" style={{ width: `${timerWidth}%` }}></div>
                <div className="timer-text">{Math.ceil(timeLeft)} сек</div>
            </div>

            <MapComponent
                key={currentQuestionIndex}
                userLocation={userLocation}
                onMapClick={handleMapClick}
                correctLocation={result ? [result.revealedLat, result.revealedLng] : null}
                showZones={!!result}
                markerKey={markerKey}
            />

            <div className="controls">
                {!result && (
                    <button className="submit-btn" onClick={handleSubmit}>
                        Ответить
                    </button>
                )}
                {showNext && (
                    <>
                        <ResultMessage result={result} />
                        <button className="next-btn" onClick={handleNext}>
                            {currentQuestionIndex + 1 < questions.length ? 'Следующий' : 'Завершить'}
                        </button>
                    </>
                )}
            </div>
        </div>
        </div>
    );
}

function ResultMessage({ result }) {
    return (
        <div className="result-message">
            {result.score === 100 ? '✅ Зелёная зона! +100' :
                result.score === 50 ? '🟡 Жёлтая зона! +50' :
                    '❌ Мимо! 0 очков'}
            {result.distanceKm !== undefined && result.distanceKm !== null && (
                <div>Ошибка: {result.distanceKm} км</div>
            )}
        </div>
    );
}