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

  function tileDrop(event, rowIndex, columnIndex) {
    const data = event.dataTransfer.getData("tile");
    const fromTile = JSON.parse(data);
    const draggedPiece = chessBoard[fromTile[0]][fromTile[1]]; 
    let newBoard = chessBoard.map(row => [...row]); 
    newBoard[rowIndex][columnIndex] = draggedPiece;
    newBoard[fromTile[0]][fromTile[1]] = "E";
    setChessBoard(newBoard);
    // console.log(fromTile);
    // console.log(rowIndex, columnIndex); 
  }

  function pieceDragStart(event, rowIndex, columnIndex){
    const data = JSON.stringify([rowIndex, columnIndex]);
    event.dataTransfer.setData("tile", data);
  }


  const domBoard = 
  (<div className='board'>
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
  </div>)
  
  return domBoard
}



export default Board
