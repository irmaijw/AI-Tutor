import React from 'react';
import Board from './components/Board';
import Tutor from './components/tutor/Tutor';

import './styles/App.css';

export default function App() {
  return (
    <div className="app">
      <h1>🎲 Number Territory</h1>

      <div className="game-layout">
        <Board />

        <Tutor />
      </div>
    </div>
  );
}
