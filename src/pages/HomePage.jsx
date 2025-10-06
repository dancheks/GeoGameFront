// client/src/pages/HomePage.jsx
import { useNavigate } from 'react-router-dom';
import '../App.css';

export default function HomePage() {
    const navigate = useNavigate();

    return (
        <div className="home-page">
            <header className="app-header">
                <h1>🌍 GeoGuessr Lite</h1>
                <p>Угадай место на карте по интуиции!</p>
            </header>
            <main className="main-content">
                <div className="game-card">
                    <p>Выберите режим игры:</p>

                    <div className="tooltip-container">
                        <button
                            className="start-button"
                            onClick={() => navigate('/game/classic')}
                        >
                            Классический
                        </button>
                        <span className="tooltip-text">
                            60 секунд на каждый вопрос. Играйте до конца списка!
                        </span>
                    </div>

                    <div className="tooltip-container">
                        <button
                            className="start-button"
                            onClick={() => navigate('/game/survival')}
                            style={{ background: '#e91e63', marginTop: '16px' }}
                        >
                            Выживание
                        </button>
                        <span className="tooltip-text">
                            Одна ошибка — и игра окончена. Точность решает всё!
                        </span>
                    </div>

                    <div className="tooltip-container">
                        <button
                            className="start-button"
                            onClick={() => navigate('/game/sprint')}
                            style={{ background: '#ff9800', marginTop: '16px' }}
                        >
                            Спринт
                        </button>
                        <span className="tooltip-text">
                            10 вопросов за 2 минуты. Быстро и азартно!
                        </span>
                    </div>
                </div>
            </main>
            <footer className="app-footer">
                <p>© {new Date().getFullYear()} • Сделано с любовью к картам</p>
            </footer>
        </div>
    );
}