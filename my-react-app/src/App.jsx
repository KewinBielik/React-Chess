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
    
    const up = onMove === "W" ? 1 : -1;
    let startingRow = onMove === "W" ? 1 : 6;

    // if (origin[1] === destination[1]) { // same collumn 
    //   if (chessBoard[destination[0]][destination[1]] !== "E") { // if square not empty
    //     console.log("Pawn cant capture forward");
    //     return false
    //   }
    //   if (destination[0] - origin[0] == 1 * up)
    // }

    return true;
  }

  function movePiece(origin, destination){
    let newBoard = chessBoard.map(row => [...row]); 
    newBoard[destination.row][destination.column] = newBoard[origin.row][origin.column];
    newBoard[origin.row][origin.column] = "E";
    setChessBoard(newBoard);
    toggleOnMove();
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
