import React from 'react';
import Tile from './Tile';
import '../styles/Board.css';
import { createBoard } from '../utils/shuffle';

export default function Board() {
  const numbers = createBoard();

  return (
    <div className="board">
      {numbers.map((number, index) => (
        <Tile key={index} number={number} />
      ))}
    </div>
  );
}
