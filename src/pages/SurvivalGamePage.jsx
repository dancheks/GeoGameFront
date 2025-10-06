// src/pages/SurvivalGamePage.jsx
import { useGameLogic } from '../hooks/useGameLogic';
import MapComponent from '../components/MapComponent';
import './GamePage.css';

export default function SurvivalGamePage() {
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
        finishGame, // ← добавили finishGame!
    } = useGameLogic({
        mode: 'survival',
        timePerQuestion: 60,
    });


    if (loading) {
        return <div className="loading">Загрузка вопросов...</div>;
    }

    const currentQuestion = questions[currentQuestionIndex];
    const isFailure = result && result.score < 100;
    const questionNumber = currentQuestionIndex + 1;
    const totalQuestions = questions.length;

    return (
        <div className="game-page-wrapper">

        <div className="game-page">
            <div className="mode-badge">
                🔥 Выживание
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
                        {isFailure ? (
                            <button className="next-btn" onClick={finishGame}>
                                Завершить игру
                            </button>
                        ) : (
                            <button className="next-btn" onClick={handleNext}>
                                Следующий (Enter)
                            </button>
                        )}
                    </>
                )}
            </div>
        </div>
        </div>
    );
}

function ResultMessage({ result }) {
    if (result.score < 100) {
        return <div className="result-message" style={{ color: '#ff5252' }}>💀 Ошибка! Игра окончена.</div>;
    }
    return <div className="result-message">✅ Выжил! +100</div>;
}