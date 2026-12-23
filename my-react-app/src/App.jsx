import { useEffect, useState, useRef } from 'react'
import * as moves from "./moves.js"
import Board from "./Board.jsx"


const initialBoard = [
  ["WR", "WN", "WB", "WQ", "WK", "WB", "WN", "WR"],
  ["WP", "WP", "WP", "WP", "WP", "WP", "WP", "WP",],
  ["E", "E", "E", "E", "E", "E", "E", "E",],
  ["E", "E", "E", "E", "E", "E", "E", "E",],
  ["E", "E", "E", "E", "E", "E", "E", "E",],
  ["E", "E", "E", "E", "E", "E", "E", "E",],
  ["BP", "BP", "BP", "BP", "BP", "BP", "BP", "BP"],
  ["BR", "BN", "BB", "BQ", "BK", "BB", "BN", "BR"]
]

const testingBoard = [
  ["E", "E", "E", "E", "WK", "E", "E", "E"],
  ["E", "E", "E", "E", "E", "WP", "WP", "WP",],
  ["E", "BP", "E", "E", "E", "E", "E", "E",],
  ["E", "E", "E", "E", "E", "E", "E", "E",],
  ["E", "E", "E", "E", "E", "E", "E", "E",],
  ["E", "E", "E", "E", "E", "E", "E", "E",],
  ["BP", "BP", "BP", "BP", "BP", "BP", "BP", "BP"],
  ["BR", "BN", "BB", "BQ", "BK", "BB", "BN", "BR"]
]

function Timer({count, time, setTime}) {
  

  const formatTime = (s) => {
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  };

  useEffect(() => {
    if (!count) return

    const id = setInterval(() => {
      setTime((current) => current - 1);
    }, 1000)
    return () => clearInterval(id);
  }, [count])
  
  return (
    <>
    {formatTime(time)}
    </>
  )
}

function Grave({takenPieces, advantage}) {
  
  const color = takenPieces[0] ? takenPieces[0].piece[0] : "B";

  return (
    <div className='grave' style={color === "B" ? {color: 'white'} : {}}>
      {takenPieces.map((piece, pieceIndex) => 
        <img 
        key={pieceIndex}
        src={import.meta.env.BASE_URL + 'Chess_' + piece.piece + '.png'}/>
      )}
      {advantage > 0 && "+" + advantage}
    </div>
  )
}


function App(){

  const timeForEachPlayer = 600;
  
  const [chessBoard, setChessBoard] = useState(initialBoard);
  const [onMove, setOnMove] = useState("W");
  const [winner, setWinner] = useState(null);
  const playedMoves = useRef([]);
  
  const [blackTime, setBlackTime] = useState(timeForEachPlayer);
  const [whiteTime, setWhiteTime] = useState(timeForEachPlayer);

  const [boardIsFlipped, setBoardIsFlipped] = useState(false);
  const [flipOnMove, setFlipOnMove] = useState(false);

  const [selectedPiece, setSelectedPiece] = useState({row: null, column: null});
  const [highlightedTiles, setHighlightedTiles] = useState([]);

  const capturedByBlack = [];
  const capturedByWhite = [];
  playedMoves.current.map(move => {
    if (move.captured[0] === "B") {
      if (move.captured[1] === "P") {
        capturedByWhite.push({piece: move.captured, points: 1});
      } else if (move.captured[1] === "N" || move.captured[1] === "B") {
        capturedByWhite.push({piece: move.captured, points: 3});
      } else if (move.captured[1] === "R") {
        capturedByWhite.push({piece: move.captured, points: 5});
      } else {
        capturedByWhite.push({piece: move.captured, points: 9});
      }
    } else if (move.captured[0] === "W") {
      if (move.captured[1] === "P") {
        capturedByBlack.push({piece: move.captured, points: 1});
      } else if (move.captured[1] === "N" || move.captured[1] === "B") {
        capturedByBlack.push({piece: move.captured, points: 3});
      } else if (move.captured[1] === "R") {
        capturedByBlack.push({piece: move.captured, points: 5});
      } else {
        capturedByBlack.push({piece: move.captured, points: 9});
      }
    }
  })
  capturedByBlack.sort((a,b) => a.points - b.points);
  capturedByWhite.sort((a,b) => a.points - b.points);

  if (blackTime <= 0 && !winner ) setWinner({color: "White", reason: "Time"});
  if (whiteTime <= 0 && !winner) setWinner({color: "Black", reason: "Time"}); 

  const isPromoting = 
    chessBoard[0].some((tile) => {
    if (tile === "P") return true;
   }) ||
   chessBoard[7].some((tile) => {
    if (tile === "P") return true; 
   });

  function tryMove(origin, destination){

    if (isPromoting){
      console.log("cant do moves while promoting");
      return;
    }

    
    const movePossible = moves.checkMove(origin, destination, chessBoard, playedMoves.current);
    if (movePossible) {
      let newBoard = chessBoard.map(row => [...row]);
      const lastMove = playedMoves.current.at(-1);
      newBoard = moves.movePiece(origin, destination, newBoard, lastMove);

      // Check for Checks!
      const king = moves.findKing(onMove, newBoard);
      const selfCheck = moves.isChecked(king, newBoard);

      if (selfCheck) {
        console.log("This move cannot be played, self check");
        return;
      }

      // PROMOTION?
      const movingPiece = newBoard[destination.row][destination.column];
      if ((movingPiece === "BP" && destination.row === 0) || 
        (movingPiece ==="WP" && destination.row === 7)) {
        newBoard[destination.row][destination.column] = "P";
      } else {
        toggleOnMove();
        mateCheck(newBoard);
        if (flipOnMove) setBoardIsFlipped(prev => !prev);
      }
      
      const newLastMove = {
        origin: origin, 
        destination: destination, 
        piece: newBoard[destination.row][destination.column],
        captured: chessBoard[destination.row][destination.column]}
      
      if (moves.isEnPassant(destination, lastMove)) {
        newLastMove.captured = oppositeColor(onMove) + "P";  
      }
        
        playedMoves.current.push(newLastMove);
        setChessBoard(newBoard);
      }
      setSelectedPiece({row: null, column: null});
  }

  function promotePiece(promoteTo, rowIndex, columnIndex) {
    let newBoard = chessBoard.map(row => [...row]);
    newBoard[rowIndex][columnIndex] = promoteTo;

    mateCheck(newBoard);

    setChessBoard(newBoard);
    toggleOnMove();
    if (flipOnMove) setBoardIsFlipped(prev => !prev);
  }

  function mateCheck(board) {

    const king = moves.findKing(oppositeColor(onMove), board); 
      if (moves.isChecked(king, board)) {
        if (moves.isMated(king, board, playedMoves.current)) {
          console.log("THE KING IS MATED");
          const winnerColor = onMove === "W" ? "White" : "Black";
          setWinner({color: winnerColor, reason: "Mate"});
        } else {
          console.log("CHECK!");
        }
      }
  }

  function oppositeColor(color) {
    return color === "W" ? "B" : "W";
  }

  function toggleOnMove(){
    setOnMove(oppositeColor(onMove));
  }

  function resetBoard() {
    setChessBoard(initialBoard);
    setOnMove("W");
    setWinner(null);
    playedMoves.current = []; 
    setWhiteTime(timeForEachPlayer);
    setBlackTime(timeForEachPlayer);

  }

  function togglePiece(rowIndex, columnIndex) {
    

    if (chessBoard[rowIndex][columnIndex][0] !== onMove) {
      return;
    }
    
    if (selectedPiece.row === null) {
      setSelectedPiece({row: rowIndex, column: columnIndex});
    } else if (selectedPiece.row === rowIndex && selectedPiece.column === columnIndex) {
      setSelectedPiece({row: null, column: null});
    } else {
      setSelectedPiece({row: rowIndex, column: columnIndex});
    }
  }

  function highlightTile(rowIndex, columnIndex) {
    const tileAlreadyHighlitghted = highlightedTiles.some((tile) => { return (tile.row === rowIndex && tile.column === columnIndex)});
    if (tileAlreadyHighlitghted) {
      const newHighlightedTiles = highlightedTiles.filter(tile => tile.row !== rowIndex || tile.column !== columnIndex);  
      setHighlightedTiles(newHighlightedTiles);
    } else {
      const newHighlightedTiles = [...highlightedTiles]
      newHighlightedTiles.push({row: rowIndex, column: columnIndex})
      setHighlightedTiles(newHighlightedTiles);
    }
  }
  
  return (
  <div className='game'>
    <div className='left-panel'>
    <button className='flip-btn' onClick={() => {setBoardIsFlipped(prev => !prev)}}>Flip Board</button>
    <label className='flip-toggle'>
      <input 
        type='checkbox'
        checked={flipOnMove}
        onChange={() => {setFlipOnMove(prev => !prev)}}
      />
      Toggle flip on each move
    </label>
    {winner && 
      <div className='winner-pop'>
        {winner.color + " has won by:"}
        <br></br>
        {winner.reason === "Time" ? "Oponent run out of time" : "Mate"}
        <button onClick={resetBoard}>Play again</button>
      </div>}
    </div>
    <div className={`board-bg${boardIsFlipped ? " flip" : ""}`} onClick={() => {setHighlightedTiles([])}}>
      <div className='grave-timer-bg'>
        <Grave 
        takenPieces={capturedByBlack}
        advantage={capturedByBlack.reduce((acc, piece) => acc + piece.points, 0) - capturedByWhite.reduce((acc, piece) => acc + piece.points, 0)}
        />
        <div className='timer'>
        <Timer 
        count={onMove === "B" && !winner}
        time={blackTime}
        setTime={setBlackTime}
        /> </div>
      </div>
      <Board 
      chessBoard={chessBoard}
      selectedPiece={selectedPiece}
      highlightedTiles={highlightedTiles}
      onMove={onMove}
      playedMoves={playedMoves}
      tryMove={tryMove}
      togglePiece={togglePiece}
      highlightTile={highlightTile}
      promotePiece={promotePiece}
      />
      <div className='grave-timer-bg'>
        <Grave 
        takenPieces={capturedByWhite}
        advantage={capturedByWhite.reduce((acc, piece) => acc + piece.points, 0) - capturedByBlack.reduce((acc, piece) => acc + piece.points, 0)}
        />
        <div className='timer white'>
        <Timer
        count={onMove === "W" && playedMoves.current.length !== 0 && !winner}
        time={whiteTime}
        setTime={setWhiteTime}
        /></div>
      </div>
    </div>
    <div className='right-panel'>

    </div>
  </div>)
}



export default App
