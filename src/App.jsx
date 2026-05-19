import { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import Board from './components/Board';
import PlayerHand from './components/PlayerHand';
import OpponentHand from './components/OpponentHand';
import GameHeader from './components/GameHeader';
import Lobby from './components/Lobby';
import WaitingRoom from './components/WaitingRoom';
import { getValidCells } from './utils/gameLogic';
import './App.css';

// 'lobby' | 'waiting' | 'playing' | 'disconnected'
export default function App() {
  const socketRef = useRef(null);
  const [phase, setPhase]         = useState('lobby');
  const [roomCode, setRoomCode]   = useState('');
  const [mySide, setMySide]       = useState(null);   // 'p1' | 'p2'
  const [gameState, setGameState] = useState(null);
  const [selectedCard, setSelectedCard] = useState(null);
  const [lobbyError, setLobbyError]     = useState('');

  // Connect socket once
  useEffect(() => {
    const socket = io();
    socketRef.current = socket;

    socket.on('room-created', ({ roomCode: code, side }) => {
      setRoomCode(code);
      setMySide(side);
      setPhase('waiting');
    });

    socket.on('room-joined', ({ roomCode: code, side }) => {
      setRoomCode(code);
      setMySide(side);
      setPhase('playing');
    });

    socket.on('game-started', () => {
      setPhase('playing');
    });

    socket.on('game-update', (state) => {
      setGameState(state);
      setSelectedCard(null);
    });

    socket.on('opponent-left', () => {
      setPhase('disconnected');
    });

    socket.on('error', ({ message }) => {
      setLobbyError(message);
    });

    return () => socket.disconnect();
  }, []);

  const handleCreateRoom = () => {
    setLobbyError('');
    socketRef.current.emit('create-room');
  };

  const handleJoinRoom = (code) => {
    setLobbyError('');
    socketRef.current.emit('join-room', { roomCode: code });
  };

  const handleSelectCard = (card) => {
    setSelectedCard(prev => prev === card ? null : card);
  };

  const handleCellClick = useCallback((row, col) => {
    if (!selectedCard || !gameState) return;
    socketRef.current.emit('make-move', { card: selectedCard, row, col });
  }, [selectedCard, gameState]);

  const handleDiscardDead = (cardIndex) => {
    socketRef.current.emit('discard-dead', { cardIndex });
  };

  const handleRestart = () => {
    setPhase('lobby');
    setRoomCode('');
    setMySide(null);
    setGameState(null);
    setSelectedCard(null);
  };

  // ── Render phases ──────────────────────────────────────────────────────

  if (phase === 'lobby') {
    return <Lobby onCreateRoom={handleCreateRoom} onJoinRoom={handleJoinRoom} error={lobbyError} />;
  }

  if (phase === 'waiting') {
    return <WaitingRoom roomCode={roomCode} />;
  }

  if (phase === 'disconnected') {
    return (
      <div className="waiting-room">
        <div className="waiting-card">
          <h2>Opponent disconnected</h2>
          <button className="btn-primary" onClick={handleRestart}>Back to Lobby</button>
        </div>
      </div>
    );
  }

  if (!gameState) return <div className="loading">Connecting…</div>;

  const { hand, opponentHandSize, chips, currentPlayer, sequences, seqCells, winner, deckSize } = gameState;
  const isMyTurn = currentPlayer === mySide;
  const opponentSide = mySide === 'p1' ? 'p2' : 'p1';

  const validCells = selectedCard && isMyTurn
    ? getValidCells(selectedCard, chips, mySide)
    : [];

  return (
    <div className="app">
      <GameHeader
        sequences={sequences}
        mySide={mySide}
        currentPlayer={currentPlayer}
        deckSize={deckSize}
        gameOver={!!winner}
        winner={winner}
        onRestart={handleRestart}
      />

      <div className="game-area">
        {/* Opponent hand — face down */}
        <OpponentHand
          count={opponentHandSize}
          isActive={!isMyTurn && !winner}
        />

        <div className="board-wrapper">
          <Board
            chips={chips}
            validCells={validCells}
            seqCells={seqCells}
            onCellClick={handleCellClick}
          />
        </div>

        {/* My hand */}
        <PlayerHand
          player={mySide}
          hand={hand}
          chips={chips}
          selectedCard={isMyTurn ? selectedCard : null}
          isActive={isMyTurn && !winner}
          onSelectCard={handleSelectCard}
          onDiscardDead={handleDiscardDead}
        />
      </div>
    </div>
  );
}
