import { useEffect, useState, useRef } from 'react'
import * as moves from "./moves.js"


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

function Tile({ tileDrop, isBlack, piece}){
     

  return (
    <div 
    className={`tile ${isBlack ? "black" : ""}`}
    onDrop={tileDrop}
    onDragOver={(event)=>{event.preventDefault()}}>
      {piece}
    </div>
  )
}

function Piece({imageSrc, onDragStart}){

  return (
    
      <img 
      src={imageSrc}
      onDragStart={onDragStart}
      ></img>
    
  )
}

function Promotion({promotePiece, promoteColor}) {


  return (
    <div className='promotion'>
    <img 
    src={import.meta.env.BASE_URL + 'Chess_' + promoteColor + 'Q.png'}
    onClick={()=>{promotePiece(promoteColor + "Q")}}
    />
    <img 
    src={import.meta.env.BASE_URL + 'Chess_' + promoteColor + 'R.png'}
    onClick={()=>{promotePiece(promoteColor + "R")}}
    />
    <img 
    src={import.meta.env.BASE_URL + 'Chess_' + promoteColor + 'B.png'}
    onClick={()=>{promotePiece(promoteColor + "B")}}
    />
    <img 
    src={import.meta.env.BASE_URL + 'Chess_' + promoteColor + 'N.png'}
    onClick={()=>{promotePiece(promoteColor + "N")}}
    />
    </div>
  )
}

function Timer({count, time, setTime, runOutOfTime}) {
  

  const formatTime = (s) => {
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  };

  useEffect(() => {
    if (!count) return

    if (time <= 0) {
      runOutOfTime();
    }

    const id = setInterval(() => {
      setTime(time - 1);
    }, 1000)
    return () => clearInterval(id);
  }, [time, count])
  
  return (
    <>
    {formatTime(time)}
    </>
  )
}


function Board(){
  const timeForEachPlayer = 600;
  
  const [chessBoard, setChessBoard] = useState(initialBoard);
  const [onMove, setOnMove] = useState("W");
  const [winner, setWinner] = useState(null);

  const [blackKing, setBlackKing] = useState({row: 7, column: 4});
  const [whiteKing, setWhiteKing] = useState({row: 0, column: 4});
  
  const [blackTime, setBlackTime] = useState(timeForEachPlayer);
  const [whiteTime, setWhiteTime] = useState(timeForEachPlayer);

  const playedMoves = useRef([]); 


  function tryMove(origin, destination){

    if (onMove.length === 2){
      console.log("cant do moves while promoting");
      return;
    }

    
    const movePossible = moves.checkMove(origin, destination, chessBoard, playedMoves.current);
    if (movePossible) {
      let newBoard = chessBoard.map(row => [...row]);
      let lastMove = playedMoves.current.at(-1);
      newBoard = moves.movePiece(origin, destination, newBoard, lastMove);

      // Check for Checks!
      let king = onMove === "W" ? whiteKing : blackKing;
      if (newBoard[king.row][king.column][0] !== onMove) {
        king = destination;
      }
      const selfCheck = moves.isChecked(king, newBoard);

      if (selfCheck) {
        console.log("This move cannot be played, self check");
        return;
      }

      // PROMOTION?
      const movingPiece = newBoard[destination.row][destination.column];
      if (movingPiece === "BP" && destination.row === 0 || 
        movingPiece ==="WP" && destination.row === 7) {
        newBoard[destination.row][destination.column] = "P";
        setOnMove(onMove + "P");
      } else {
        toggleOnMove();
      }


      mateCheck(newBoard);


      lastMove = {
        origin: origin, 
        destination: destination, 
        piece: newBoard[destination.row][destination.column]}
        playedMoves.current.push(lastMove);
        
        if (lastMove.piece[1] === "K") {
          const newKing = {row: lastMove.destination.row, column: lastMove.destination.column};
          if (onMove === "B") {
            setBlackKing(newKing) 
          } else {
            setWhiteKing(newKing)
          } 
        }
        setChessBoard(newBoard);
    }
  }

  function promotePiece(promoteTo, rowIndex, columnIndex) {
    let newBoard = chessBoard.map(row => [...row]);
    newBoard[rowIndex][columnIndex] = promoteTo;

    mateCheck(newBoard);

    setChessBoard(newBoard);
    toggleOnMove();
  }

  function mateCheck(board) {

    const king = onMove[0] === "W" ? blackKing : whiteKing; 
      if (moves.isChecked(king, board)) {
        // CHECKMATE CHECK  
        if (moves.isMated(king, board, playedMoves.current)) {
          console.log("THE KING IS MATED");
          const winnerFullName = onMove === "W" ? "White" : "Black";
          setWinner(winnerFullName);
          setOnMove("PAUSE");
        } else {
          console.log("CHECK!");
        }
      }
  }

  function toggleOnMove(){
    onMove[0] === "W" ? setOnMove("B") : setOnMove("W");
  }

  function resetBoard() {
    setChessBoard(initialBoard);
    setOnMove("W");
    setWinner(null);
    setBlackKing({row: 7, column: 4});
    setWhiteKing({row: 0, column: 4});
    playedMoves.current = []; 
    setWhiteTime(timeForEachPlayer);
    setBlackTime(timeForEachPlayer);

  }

  function tileDrop(event, rowIndex, columnIndex) {
    const data = event.dataTransfer.getData("origin");
    const origin = JSON.parse(data);
    const movingPieceColor = chessBoard[origin.row][origin.column][0];

    if (onMove === movingPieceColor){
      const destination = {row: rowIndex, column: columnIndex};
      tryMove(origin, destination);
    } else {
      console.log(onMove==="W" ? "White" : "Black" + " is on move");
    }
  }

  function pieceDragStart(event, rowIndex, columnIndex){
    const data = JSON.stringify({row: rowIndex, column: columnIndex});
    event.dataTransfer.setData("origin", data);
  }


  const domBoard = 
  (
  <>

  {winner && 
    <div className='winner-pop'>
      {winner + " has won by:"}
      <br></br>
      {onMove === "Time" ? "Oponent run out of time" : "Mate"}
      <button onClick={resetBoard}>Play again</button>
    </div>}

  <div className='game'>
  <div className='timer'>
  <Timer 
  count={onMove[0] === "B"}
  time={blackTime}
  setTime={setBlackTime}
  runOutOfTime={()=>{
    setWinner("White")
    setOnMove("Time");
  }}
  /> </div>
  <div className='board'>
    {chessBoard.map((row, rowIndex) => 
    <div 
    key={rowIndex}
    className='row'>
      {row.map((tile, columnIndex) => 
      <Tile 
      key={columnIndex}
      tileDrop={(e)=>{tileDrop(e, rowIndex, columnIndex)}}
      isBlack={(rowIndex + columnIndex)%2===0}
      piece={tile !== "E" && 
        tile !== "P" ?
        <Piece 
        onDragStart={(e)=>{pieceDragStart(e, rowIndex, columnIndex)}}
        imageSrc={import.meta.env.BASE_URL + 'Chess_' + tile + '.png'}>
        </Piece> : tile === "P" &&
        <Promotion
        promotePiece={(promoteTo)=>{promotePiece(promoteTo, rowIndex, columnIndex)}}
        promoteColor={onMove[0]}
        >

        </Promotion>
        }
        >
      </Tile>
      )}
    </div>
    )}
  </div>
  <div className='timer white'>
  <Timer
  count={onMove[0] === "W" && playedMoves.current.length !== 0}
  time={whiteTime}
  setTime={setWhiteTime}
  runOutOfTime={()=>{
    setWinner("Black")
    setOnMove("Time");
  }}
  /></div>
  </div>
  </>)
  
  return domBoard
}



export default Board
