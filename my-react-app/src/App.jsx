import { useEffect, useState, useRef } from 'react'
// import whitePawnImg from './assets/Chess_plt60.png'
// import whiteRookImg from './assets/Chess_WR.png'
// import whiteKnightImg from './assets/Chess_WN.png'
// import whiteBishopImg from './assets/Chess_WB.png'
// import whiteKingImg from './assets/Chess_WK.png'
// import whiteQueenImg from './assets/Chess_WQ.png'

// import BlackPawnImg from './assets/Chess_BP.png'
// import BlackRookImg from './assets/Chess_BR.png'
// import BlackKnightImg from './assets/Chess_BN.png'
// import BlackBishopImg from './assets/Chess_BB.png'
// import BlackKingImg from './assets/Chess_BK.png'
// import BlackQueenImg from './assets/Chess_BQ.png'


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
  
  const lastMove = useRef(null);

  function tryMove(origin, destination){
    const movePossible = checkMove(origin, destination);
    if (movePossible) {
      movePiece(origin, destination);
    }
  }

  function checkMove(origin, destination){
    
    if (origin.row === destination.row && origin.column === destination.column){
      console.log("moving in place, not legal");
      return false;
    } else if (onMove === chessBoard[destination.row][destination.column][0]) {
      console.log("cant capture own pieces");
      return false;
    } 
    
    
    const piece = chessBoard[origin.row][origin.column];
    if (piece[1]==="P"){
      return canPawnMove(origin, destination);
    } else if (piece[1]==="R") {
      console.log("A rook move");
    } else if (piece[1]==="N") {
      console.log("A Knight move");
    } else if (piece[1]==="B") {
      console.log("A Bishop move");
    } else if (piece[1]==="K") {
      console.log("A King move");
    } else if (piece[1]==="Q") {
      console.log("A Queen move");
    }
    return true;
  }

  function canPawnMove(origin, destination){

    function canEnPassant() {
      console.log(lastMove);
      if (chessBoard[lastMove.current.destination.row][lastMove.current.destination.column][1] === "P") {
        if (lastMove.current.origin.row - forwardDirection === destination.row && lastMove.current.destination.column === destination.column ) {
          console.log("En passant possible");
          return true;
        }
      } 
      console.log("En passant not possible");
      return false;
    }
    
    const forwardDirection = onMove === "W" ? 1 : -1;
    
    if ((destination.row - origin.row) * forwardDirection <= 0) {
      console.log("Pawns cant move backwards (or on the same row)")
      return false;
    }
    
    const startingRow = onMove === "W" ? 1 : 6;
    const distance = (destination.row - origin.row) * forwardDirection;
    const isCapture = chessBoard[destination.row][destination.column] !== "E";

    if (origin.column === destination.column && !isCapture) { 
      if (distance > 2) {
        console.log("Pawns can move up by 1 square (or 2 from the starting tile");
        return false;
      } else if (distance === 2) {
        console.log("Pawn moves 2 squares up - legal if on starting row and if the line is clear")
        return origin.row === startingRow && chessBoard[destination.row - forwardDirection][destination.column] === "E";
      } else {
        console.log("Pawn moves up by 1 square");
        return true;
      }
    } else if (Math.abs(origin.column - destination.column) === 1) {
      
      if (lastMove.current !== null && !isCapture){
        return canEnPassant();
      }
      
      console.log("Pawn captures - legal if there is a piece to capture")
      return isCapture;
    } else {
      console.log("Illegal pawn move")
      return false;
    }
      
    
    console.log("Unchecked move");
    return true;
  }



  function movePiece(origin, destination){
    
    
    
    let newBoard = chessBoard.map(row => [...row]); 
    newBoard[destination.row][destination.column] = newBoard[origin.row][origin.column];
    
    // If En Passant - remove the pawn that sits on the other tile
    if (
      chessBoard[origin.row][origin.column][1] === "P" && 
      chessBoard[destination.row][destination.column] === "E" &&
      destination.column !== origin.column ) {
        newBoard[lastMove.current.destination.row][lastMove.current.destination.column] = "E";
      }
      
    newBoard[origin.row][origin.column] = "E";
      
    setChessBoard(newBoard);
    toggleOnMove();
    lastMove.current = {origin: origin, destination: destination};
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
