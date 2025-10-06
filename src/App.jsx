// src/App.jsx
import { Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import ClassicGamePage from './pages/ClassicGamePage';
import SurvivalGamePage from './pages/SurvivalGamePage';
import SprintGamePage from './pages/SprintGamePage';
import ResultsPage from './pages/ResultsPage';
import './App.css';

function App() {
    return (
        <div className="app-container">
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/game/classic" element={<ClassicGamePage />} />
                <Route path="/game/survival" element={<SurvivalGamePage />} />
                <Route path="/game/sprint" element={<SprintGamePage />} />
                <Route path="/results" element={<ResultsPage />} />
            </Routes>
        </div>
    );
}

export default App;