import { useEffect, useState } from 'react'
import pieceImg from './assets/Chess_plt60.png'




function Board(){
  

    const rows = 8, cols = 8;
    const matrix = Array.from({ length: rows }, () => Array(cols).fill(0));   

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


    const board = initialBoard.map((row, rowIndex) =>
      <div className='row'>
        {row.map((tile, tileIndex) => 
        <div className={`tile ${(rowIndex + tileIndex)%2 ===0 ? "black" : ""}`} onClick={tileClick}>
            <div className='piece'>
              {initialBoard[rowIndex][tileIndex] === "WP" && <img src={pieceImg}></img> }
            </div>
        </div>
        )}
      </div>
    )

    const [currentBoard, setCurrentBoard] = useState(board);



  function tileClick() {
    let row = currentBoard[0];
    console.log(row.props);
  }
  
  return (
    <div className='board'>
      {currentBoard}
    </div>
  )
}

function Row(props){
  return(
    <div className={'row'}>
      {props.tiles.map((tile, index) => 
        <Tile 
        black={!((props.index + index)%2 === 0)}
        />
      )}
    </div>
  )
}

function Tile(props){
  return( 
  <div className={`tile ${props.black ? "black" : ""}`} onClick={()=>{console.log("yoo")}}  >
  </div>
)}

function Piece(props){
  return (
    <div className='piece'>
      <img src={pieceImg}></img>
    </div>
  )
}

export default Board
