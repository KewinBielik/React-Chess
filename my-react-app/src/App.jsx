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
    
    const up = 1;
    const startingRow = 1;
    if (onMove === "B") {
      up = -1;
      startingRow = 6;
    }

    // if (origin[1] === direction[1]) { // same collumn 
    //   if (chessBoard[direction[0]][direction[1]] !== "E") { // if square not empty
    //     console.log("Pawn cant capture forward");
    //     return false
    //   }
    //   if (direction[0] - origin[0] == 1 * up)
    // }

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
