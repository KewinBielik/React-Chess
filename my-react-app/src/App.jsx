import { useEffect, useState } from 'react'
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
  ["BR", "BN", "BB", "BQ", "BK", "BB", "BN", "BR"],
  ["BP", "BP", "BP", "BP", "BP", "BP", "BP", "BP"],
  ["E", "E", "E", "E", "E", "E", "E", "E",],
  ["E", "E", "E", "E", "E", "E", "E", "E",],
  ["E", "E", "E", "E", "E", "E", "E", "E",],
  ["E", "E", "E", "E", "E", "E", "E", "E",],
  ["WP", "WP", "WP", "WP", "WP", "WP", "WP", "WP",],
  ["WR", "WN", "WB", "WQ", "WK", "WB", "WN", "WR"]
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

  function tryMove(origin, direction){
    const movePossible = checkMove(origin, direction);
    if (movePossible) {
      movePiece(origin, direction);
    }
  }

  function checkMove(origin, direction){
    
    if (origin[0] === direction[0] && origin[1] === direction[1]){
      console.log("moving in place, not legal");
      return false;
    } else if (onMove === chessBoard[direction[0]][direction[1]][0]) {
      console.log("cant capture own pieces");
      return false;
    } 
    
    
    const piece = chessBoard[origin[0]][origin[1]];
    if (piece[1]==="P"){
      return canPawnMove(origin, direction);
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

  function canPawnMove(origin, direction){
    
    // const up = 1;
    // const startingRow = 6;
    // if (onMove === "B") {
    //   up = -1;
    //   startingRow = 1;
    // }

    // if (origin[1] === direction[1]) { // same collumn 
    //   if (chessBoard[direction[0]][direction[1]] !== "E") { // if square not empty
    //     console.log("Pawn cant capture forward");
    //     return false
    //   }
    //   if (direction[0] - origin[0] == 1 * up)
    // }


    if (onMove ==="W"){
      if (origin[0] <= direction[0]) {
        console.log("white pawn cant go back");
        return false;
      } else if (origin[1] !== direction[1]) {
        if (Math.abs(origin[1] - direction[1]) > 1 || origin[0] - direction[0] !== 1) {
          console.log("white pawn cant go sideways like this");
          return false;
        } else {
          if (chessBoard[direction[0]][direction[1]][0] === "B") {
            console.log("white captures black, legal");
          } else {
            console.log("no black piece to capture");
            return false;
          }
        }
      } else if (origin[0] === 6 && direction[0] === 4 && origin[1] === direction[1]) {
        console.log("white pawn on 2nd row, can move 2 squares up");
        return true;
      } else if (origin[0] - direction[0] > 1) {
        console.log("white pawn can't move more than 1 square");
        return false;
      } 
    } else {
      if (origin[0] >= direction[0]) {
        console.log("black pawn cant go back");
        return false;
      } else if (origin[1] !== direction[1]) {
        if (Math.abs(origin[1] - direction[1]) > 1 || origin[0] - direction[0] !== -1) {
          console.log("black pawn cant go sideways like this");
          return false;
        } else {
          if (chessBoard[direction[0]][direction[1]][0] === "W") {
            console.log("black captures white, legal");
          } else {
            console.log("no white piece to capture");
            return false;
          }
        }
      } else if (origin[0] === 1 && direction[0] === 3 && origin[1] === direction[1]) {
        console.log("black pawn on 7th row, can move 2 squares down")
        return true;
      } else if (origin[0] - direction[0] < -1) {
        console.log("black pawn can't move more than 1 square");
        return false;
      }
    }
    return true;
  }

  function movePiece(origin, direction){
    let newBoard = chessBoard.map(row => [...row]); 
    newBoard[direction[0]][direction[1]] = newBoard[origin[0]][origin[1]];
    newBoard[origin[0]][origin[1]] = "E";
    setChessBoard(newBoard);
    toggleOnMove();
  }

  function toggleOnMove(){
    onMove === "W" ? setOnMove("B") : setOnMove("W");
  }

  function tileDrop(event, rowIndex, columnIndex) {
    const data = event.dataTransfer.getData("tile");
    const fromTile = JSON.parse(data);
    const movingPieceColor = chessBoard[fromTile[0]][fromTile[1]][0];

    if (onMove === movingPieceColor){
      tryMove(fromTile, [rowIndex, columnIndex]);
    } else {
      console.log((onMove==="W" ? "White" : "Black") + " is on move");
    }

    // console.log(fromTile);
    // console.log(rowIndex, columnIndex); 
  }

  function pieceDragStart(event, rowIndex, columnIndex){
    const data = JSON.stringify([rowIndex, columnIndex]);
    event.dataTransfer.setData("tile", data);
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
      isBlack={!((rowIndex + columnIndex)%2===0)}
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
