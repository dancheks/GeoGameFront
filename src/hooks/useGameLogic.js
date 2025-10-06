// src/hooks/useGameLogic.js

import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

export const useGameLogic = ({
                                 mode,
                                 questionLimit = null,
                                 timePerQuestion = 60,
                                 totalTime = null,
                                 enableShortcuts = true, // ← новая опция
                             }) => {
    const [questions, setQuestions] = useState([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [userLocation, setUserLocation] = useState(null);
    const [result, setResult] = useState(null);
    const [totalScore, setTotalScore] = useState(0);
    const [answers, setAnswers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showNext, setShowNext] = useState(false);
    const [timeLeft, setTimeLeft] = useState(totalTime || timePerQuestion);
    const [timerWidth, setTimerWidth] = useState(100);

    const intervalRef = useRef(null);
    const startTimeRef = useRef(null);
    const navigate = useNavigate();
    const [markerKey, setMarkerKey] = useState(0);

    // --- Все методы обернём в useCallback для стабильности ---
    const finishGame = useCallback(() => {
        navigate('/results', { state: { totalScore, answers } });
    }, [navigate, totalScore, answers]);

    const handleTimeUp = useCallback(() => {
        const currentQuestion = questions[currentQuestionIndex];
        const answer = {
            question: currentQuestion,
            userLat: 0,
            userLng: 0,
            score: 0,
            revealedLat: 0,
            revealedLng: 0,
            distanceKm: null,
        };
        setAnswers(prev => [...prev, answer]);
        setResult({ score: 0, revealedLat: 0, revealedLng: 0 });
        setTotalScore(prev => prev + 0);

        setShowNext(true);
    }, [questions, currentQuestionIndex]);

    const handleMapClick = useCallback((latlng) => {
        if (result) return;
        setUserLocation(latlng);
        setMarkerKey(prev => prev + 1);
    }, [result]);

    const handleSubmit = useCallback(async () => {
        if (!userLocation) {
            alert('Сначала выберите точку на карте!');
            return;
        }

        if (intervalRef.current && mode !== 'sprint') {
            clearInterval(intervalRef.current);
        }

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

        const answer = {
            question: currentQuestion,
            userLat: userLocation.lat,
            userLng: userLocation.lng,
            score: data.score,
            revealedLat: data.revealedLat,
            revealedLng: data.revealedLng,
            distanceKm: data.distanceKm,
        };
        setAnswers(prev => [...prev, answer]);

        setShowNext(true);
    }, [userLocation, questions, currentQuestionIndex, mode]);

    const handleNext = useCallback(() => {
        if (currentQuestionIndex + 1 < questions.length) {
            setCurrentQuestionIndex(prev => prev + 1);
            setUserLocation(null);
            setResult(null);
            setShowNext(false);
        } else {
            finishGame();
        }
    }, [currentQuestionIndex, questions.length, finishGame]);

    // --- Загрузка вопросов ---
    useEffect(() => {
        fetch('/questions')
            .then(res => res.json())
            .then(data => {
                if (data.length === 0) {
                    alert('Нет вопросов в базе!');
                    navigate('/');
                    return;
                }
                const gameQuestions = questionLimit ? data.slice(0, questionLimit) : data;
                setQuestions(gameQuestions);
                setLoading(false);
            })
            .catch(err => {
                console.error('Ошибка загрузки вопросов:', err);
                alert('Не удалось загрузить вопросы');
                navigate('/');
            });
    }, [navigate, questionLimit]);

    // --- Таймеры (оставляем как есть) ---
    const endTimeRef = useRef(null);

// При запуске спринта:
    useEffect(() => {
        if (mode !== 'sprint' || loading || totalTime === null) return;
        if (endTimeRef.current) return; // уже запущен

        const endTime = Date.now() + totalTime * 1000;
        endTimeRef.current = endTime;

        const interval = setInterval(() => {
            const now = Date.now();
            const remaining = Math.max(0, endTime - now) / 1000;
            const width = (remaining / totalTime) * 100;

            setTimeLeft(Math.ceil(remaining));
            setTimerWidth(width);

            if (remaining <= 0) {
                clearInterval(interval);
                finishGame();
            }
        }, 50);

        intervalRef.current = interval;

        return () => clearInterval(interval);
    }, [mode, loading, totalTime, finishGame]);

    useEffect(() => {
        if (mode === 'sprint' || loading || result) return;

        setTimeLeft(timePerQuestion);
        setTimerWidth(100);
        if (intervalRef.current) clearInterval(intervalRef.current);

        const startTime = Date.now();
        startTimeRef.current = startTime;

        intervalRef.current = setInterval(() => {
            const elapsed = (Date.now() - startTime) / 1000;
            const newTimeLeft = Math.max(0, timePerQuestion - elapsed);
            const newWidth = (newTimeLeft / timePerQuestion) * 100;

            setTimeLeft(Math.ceil(newTimeLeft));
            setTimerWidth(newWidth);

            if (newTimeLeft <= 0) {
                clearInterval(intervalRef.current);
                handleTimeUp();
            }
        }, 50);

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [currentQuestionIndex, loading, result, mode, timePerQuestion, handleTimeUp]);

    // ✅ --- Горячие клавиши ВНУТРИ ХУКА ---
    // Внутри useGameLogic.js

    useEffect(() => {
        if (!enableShortcuts) return;

        const handleKeyDown = (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();

                if (!result && userLocation) {
                    // Этап: выбор точки → отправить ответ
                    handleSubmit();
                } else if (showNext) {
                    // Этап: результат показан
                    if (mode === 'survival' && result && result.score < 100) {
                        // В выживании при ошибке — завершить игру
                        finishGame();
                    } else {
                        // Во всех остальных случаях — следующий вопрос
                        handleNext();
                    }
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [
        result,
        userLocation,
        showNext,
        handleSubmit,
        handleNext,
        finishGame, // ← добавили finishGame в зависимости!
        mode,
        enableShortcuts
    ]);

    // --- Возвращаем всё ---
    return {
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
        finishGame,
    };
};