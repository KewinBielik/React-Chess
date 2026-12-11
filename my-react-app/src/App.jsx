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


function Board(){
  
  const [chessBoard, setChessBoard] = useState(initialBoard);
  const [onMove, setOnMove] = useState("W");
  
  const [blackKing, setBlackKing] = useState({row: 7, column: 4});
  const [whiteKing, setWhiteKing] = useState({row: 0, column: 4});

  const playedMovesList = useRef([]); 

  function tryMove(origin, destination){
    const lastMove = playedMovesList.current.at(-1);
    const movePossible = moves.checkMove(origin, destination, chessBoard, lastMove);
    if (movePossible) {
      let newBoard = chessBoard.map(row => [...row]);

        // En Passant check
      if (chessBoard[origin.row][origin.column][1] === "P")
        {
          const lastMove = playedMovesList.current.at(-1);
          if (moves.isEnPassant(destination, lastMove)) {
            newBoard[lastMove.destination.row][lastMove.destination.column] = "E";
            console.log("EN PASSANT DETECTED");
          }
        }
        
      // Move piece
      newBoard[destination.row][destination.column] = newBoard[origin.row][origin.column];
      newBoard[origin.row][origin.column] = "E";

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

      king = onMove === "W" ? blackKing : whiteKing;
      const enemyCheck = moves.isChecked(king,newBoard) 
      if (enemyCheck) {
        console.log("CHECK!");
      }


      const lastMove = {
        origin: origin, 
        destination: destination, 
        piece: newBoard[destination.row][destination.column]}
        playedMovesList.current.push(lastMove);
        
        if (lastMove.piece[1] === "K") {
          const newKing = {row: lastMove.destination.row, column: lastMove.destination.column};
          if (onMove === "B") {
            setBlackKing(newKing) 
          } else {
            setWhiteKing(newKing)
          } 
        }
        setChessBoard(newBoard);
        toggleOnMove(); 
    }

  
  }

  function movePiece(origin, destination){
    
    let newBoard = chessBoard.map(row => [...row]); 
    
    // En Passant check
    if (chessBoard[origin.row][origin.column][1] === "P")
    {
      const lastMove = playedMovesList.current.at(-1);
      console.log(lastMove);
      if (moves.isEnPassant(destination, lastMove)) {
        newBoard[lastMove.destination.row][lastMove.destination.column] = "E";
        console.log("EN PASSANT DETECTED");
      }
    } 
      
    // Move piece
    newBoard[destination.row][destination.column] = newBoard[origin.row][origin.column];
    newBoard[origin.row][origin.column] = "E";
      
    setChessBoard(newBoard);
    toggleOnMove(); 
    playedMovesList.current.push({
      origin: origin, 
      destination: destination, 
      piece: newBoard[destination.row][destination.column]});
  }

  function toggleOnMove(){
    onMove === "W" ? setOnMove("B") : setOnMove("W");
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

    // console.log(fromTile);
    // console.log(rowIndex, columnIndex); 
  }

  function pieceDragStart(event, rowIndex, columnIndex){
    const data = JSON.stringify({row: rowIndex, column: columnIndex});
    event.dataTransfer.setData("origin", data);
  }


  


  const domBoard = 
  (
  <>
  {onMove==="W" ? 
  <h1 style={{color:'white'}}>On move: White</h1> :
  <h1>On move: Black</h1>}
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
        <Piece 
        onDragStart={(e)=>{pieceDragStart(e, rowIndex, columnIndex)}}
        imageSrc={'/src/assets/Chess_' + tile + ".png"}>
        </Piece>}
        >
      </Tile>
      )}
    </div>
    )}
  </div>
  </>)
  
  return domBoard
}



export default Board
