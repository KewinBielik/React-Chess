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



function Board(){
  
    const [chessBoard, setChessBoard] = useState(initialBoard);

    function Tile({ rowIndex, columnIndex, piece}){
        
    

    function tileDrop(event) {
      const data = event.dataTransfer.getData("tile");
      const fromRow = data[0];
      const fromColumn = data[2];
      const draggedPiece = chessBoard[fromRow][fromColumn]; 
      let newBoard = chessBoard;
      newBoard[rowIndex][columnIndex] = draggedPiece;
      newBoard[fromRow][fromColumn] = "E";
      setChessBoard([...newBoard]);
      console.log(data);
      console.log(rowIndex, columnIndex); 
    }
      
      return (
        <div 
        className={`tile ${(rowIndex + columnIndex)%2 ===0 ? "" : "black"}`}
        onDrop={tileDrop}
        onDragOver={(event)=>{event.preventDefault()}}>
          {piece}
        </div>
      )
    }

    function Piece({rowIndex, columnIndex, piece}){

      let imageSrc = '/src/assets/Chess_' + piece + ".png";


      function pieceDragStart(piece){
        piece.dataTransfer.setData("tile", [rowIndex, columnIndex]);
      }

      return (
        
          <img 
          src={imageSrc}
          onDragStart={pieceDragStart}
          ></img>
        
      )
    }
  
  
  return (
    <div className='board'>
      {chessBoard.map((row, rowIndex) => 
      <div 
      key={rowIndex}
      className='row'>
        {row.map((tile, columnIndex) => 
        <Tile key={columnIndex}
        rowIndex={rowIndex}
        columnIndex={columnIndex}
        piece={tile !== "E" && 
          <Piece 
          rowIndex={rowIndex}
          columnIndex={columnIndex}
          piece={tile}>
          </Piece>}
          >

        </Tile>
        )}
      </div>
      )}
    </div>
  )
}



export default Board
