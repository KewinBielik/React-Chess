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

function Tile({ tileDrop, tileClick, isBlack, isSelected, isSeen, piece}){
     

  return (
    <div 
    className={`tile ${isBlack ? "black" : ""} ${isSelected || isSeen ? "selected" : ""}`}
    onClick={tileClick}
    onDrop={tileDrop}
    onDragOver={(event)=>{event.preventDefault()}}>
      {piece}
    </div>
  )
}

function Piece({imageSrc, onDragStart, onClick}){

  return (
    
      <img 
      src={imageSrc}
      onDragStart={onDragStart}
      onClick={onClick}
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
  
  const color = takenPieces[0] ? takenPieces[0][0] : "B";

  return (
    <div className='grave' style={color === "B" ? {color: 'white'} : {}}>
      {takenPieces.map((piece, pieceIndex) => 
        piece[1] === "P" && <img 
        key={pieceIndex}
        src={import.meta.env.BASE_URL + 'Chess_' + piece + '.png'}/>
      )}
      {takenPieces.map((piece, pieceIndex) => 
        piece[1] === "N" && <img 
        key={pieceIndex}
        src={import.meta.env.BASE_URL + 'Chess_' + piece + '.png'}/>
      )}
      {takenPieces.map((piece, pieceIndex) => 
        piece[1] === "B" && <img 
        key={pieceIndex}
        src={import.meta.env.BASE_URL + 'Chess_' + piece + '.png'}/>
      )}
      {takenPieces.map((piece, pieceIndex) => 
        piece[1] === "R" && <img 
        key={pieceIndex}
        src={import.meta.env.BASE_URL + 'Chess_' + piece + '.png'}/>
      )}
      {takenPieces.map((piece, pieceIndex) => 
        piece[1] === "Q" && <img 
        key={pieceIndex}
        src={import.meta.env.BASE_URL + 'Chess_' + piece + '.png'}/>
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

  const [selectedPiece, setSelectedPiece] = useState({row: null, columnIndex: null});
  
  const selectedPieceCanMoveTo = [];
  if (selectedPiece.row !== null) {
    chessBoard.map((row, rowIndex) => {
      row.map((tile, columnIndex) => {
        const movePossible = moves.checkMove(selectedPiece, {row: rowIndex, column: columnIndex}, chessBoard, playedMoves.current);
        if (movePossible) {
          let testBoard = chessBoard.map(row => [...row]);
          let lastMove = playedMoves.current.at(-1);
          testBoard = moves.movePiece(selectedPiece, {row: rowIndex, column: columnIndex}, testBoard, lastMove);
          const king = moves.findKing(onMove, testBoard);
          const selfCheck = moves.isChecked(king, testBoard);
          if (!selfCheck) selectedPieceCanMoveTo.push({row: rowIndex, column: columnIndex});
        }
      })
    })
  }

  const graveWhite = [];
  const graveBlack = [];
  playedMoves.current.map(move => {
    if (move.captured[0] === "B") {
      graveBlack.push(move.captured);
    } else if (move.captured[0] === "W") {
      graveWhite.push(move.captured);
    }
  })

  const blackPoints = graveWhite.reduce((acc, piece) => {
    if (piece[1] === "P") {
      return acc + 1;
    } else if (piece[1] === "N" || piece[1] === "B") {
      return acc + 3;
    } else if (piece[1] === "R") {
      return acc + 5
    } else {
      return acc + 9
    }
  }, 0)
  
  const whitePoints = graveBlack.reduce((acc, piece) => {
    if (piece[1] === "P") {
      return acc + 1;
    } else if (piece[1] === "N" || piece[1] === "B") {
      return acc + 3;
    } else if (piece[1] === "R") {
      return acc + 5
    } else {
      return acc + 9
    }
  }, 0)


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
      let lastMove = playedMoves.current.at(-1);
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




      lastMove = {
        origin: origin, 
        destination: destination, 
        piece: newBoard[destination.row][destination.column],
        captured: chessBoard[destination.row][destination.column]}
        playedMoves.current.push(lastMove);
        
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

  function tileClick(rowIndex, columnIndex) {
    if (selectedPiece.row !== null) {
      if (chessBoard[rowIndex][columnIndex][0] === onMove) {
        return
      } else [
        tryMove(selectedPiece, {row: rowIndex, column: columnIndex})
      ]
    }
  }

  function tileDrop(event, rowIndex, columnIndex) {
    const data = event.dataTransfer.getData("origin");
    const origin = JSON.parse(data);
    const movingPieceColor = chessBoard[origin.row][origin.column][0];

    if (onMove === movingPieceColor){
      const destination = {row: rowIndex, column: columnIndex};
      tryMove(origin, destination);
    } else {
      console.log((onMove==="W" ? "White" : "Black") + " is on move");
    }
  }

  function pieceDragStart(event, rowIndex, columnIndex){
    const data = JSON.stringify({row: rowIndex, column: columnIndex});
    event.dataTransfer.setData("origin", data);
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


  const domBoard = 
  (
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
    <div className={`board-bg${boardIsFlipped ? " flip" : ""}`}>
      <div className='grave-timer-bg'>
        <Grave 
        takenPieces={graveWhite}
        advantage={blackPoints > whitePoints ? blackPoints - whitePoints : 0}
        />
        <div className='timer'>
        <Timer 
        count={onMove === "B" && !winner}
        time={blackTime}
        setTime={setBlackTime}
        /> </div>
      </div>
      <div className='board'>
        {chessBoard.map((row, rowIndex) => 
        <div 
        key={rowIndex}
        className='row'>
          {row.map((tile, columnIndex) => 
          <Tile 
          key={columnIndex}
          tileClick={()=>{tileClick(rowIndex, columnIndex)}}
          tileDrop={(e)=>{tileDrop(e, rowIndex, columnIndex)}}
          isBlack={(rowIndex + columnIndex)%2===0}
          isSelected={selectedPiece.row === rowIndex && selectedPiece.column === columnIndex}
          isSeen={selectedPieceCanMoveTo.some(tile => tile.row === rowIndex && tile.column === columnIndex)}
          piece={tile.length === 2 ?
            <Piece 
            onClick={()=>{togglePiece(rowIndex, columnIndex)}}
            onDragStart={(e)=>{pieceDragStart(e, rowIndex, columnIndex)}}
            imageSrc={import.meta.env.BASE_URL + 'Chess_' + tile + '.png'}>
            </Piece> : tile === "P" &&
            <Promotion
            promotePiece={(promoteTo)=>{promotePiece(promoteTo, rowIndex, columnIndex)}}
            promoteColor={onMove}
            >

            </Promotion>
            }
            >
          </Tile>
          )}
        </div>
        )}
      </div>
      <div className='grave-timer-bg'>
        <Grave 
        takenPieces={graveBlack}
        advantage={whitePoints > blackPoints ? whitePoints - blackPoints : 0}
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
  
  return domBoard
}



export default App
