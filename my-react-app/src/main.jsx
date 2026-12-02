import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import pieceImg from './assets/Chess_plt60.png'
// import App from './App.jsx'

const rows = 8, cols = 8;
const matrix = Array.from({ length: rows }, () => Array(cols).fill(0));   

function Board(props){
  return (
    <div className='board'>
      {props.matrix.map((row,index) =>
        <Row 
        tiles={row}
        index={index}
        />
      )}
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
  <div className={`tile ${props.black ? "black" : ""}`}>
  </div>
)}

function Piece(props){
  return (
    <div className='piece'>
      <img src={pieceImg}></img>
    </div>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>    
    <Board 
    matrix={matrix}
    />
  </StrictMode>,
)
