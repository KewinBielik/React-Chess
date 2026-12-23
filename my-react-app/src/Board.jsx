import * as moves from "./moves.js"

function Tile({ tileDrop, tileClick, tileRightClick, isBlack, isSelected, isSeen, isHighlighted, content}){
     
    return (
      <div 
      className={`tile ${isBlack ? "black" : ""} ${isHighlighted ? "highlighted" : isSelected || isSeen ? "selected" : ""}`}
      onClick={tileClick}
      onContextMenu={(e) => 
        { e.preventDefault(); 
        tileRightClick()}}
      onDrop={tileDrop}
      onDragOver={(event)=>{event.preventDefault()}}>
        {content}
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


function Board({chessBoard, selectedPiece, highlightedTiles, tryMove, onMove, togglePiece, highlightTile, promotePiece, playedMoves}) {
    
    function tileClick(rowIndex, columnIndex) {
        if (selectedPiece.row !== null) {
          if (chessBoard[rowIndex][columnIndex][0] === onMove) {
            return
          } else {
            tryMove(selectedPiece, {row: rowIndex, column: columnIndex})
          }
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

    function selectedPieceCanMoveTo (rowIndex, columnIndex) {
        if (selectedPiece.row !== null) {
            const movePossible = moves.checkMove(selectedPiece, {row: rowIndex, column: columnIndex}, chessBoard, playedMoves.current);
            if (movePossible) {
                let testBoard = chessBoard.map(row => [...row]);
                const lastMove = playedMoves.current.at(-1);
                testBoard = moves.movePiece(selectedPiece, {row: rowIndex, column: columnIndex}, testBoard, lastMove);
                const king = moves.findKing(onMove, testBoard);
                const selfCheck = moves.isChecked(king, testBoard);
                if (!selfCheck) return true;
            } 
        }
    }
    
    return (
        <div className='board'>
        {chessBoard.map((row, rowIndex) => 
        <div 
        key={rowIndex}
        className='row'>
          {row.map((tile, columnIndex) => 
          <Tile 
          key={columnIndex}
          tileClick={()=>{tileClick(rowIndex, columnIndex)}}
          tileRightClick={() => {highlightTile(rowIndex, columnIndex)}}
          tileDrop={(e)=>{tileDrop(e, rowIndex, columnIndex)}}
          isBlack={(rowIndex + columnIndex)%2===0}
          isSelected={selectedPiece.row === rowIndex && selectedPiece.column === columnIndex}
          isSeen={selectedPieceCanMoveTo(rowIndex, columnIndex)}
          isHighlighted={highlightedTiles.some((tile) => {return (tile.row === rowIndex && tile.column === columnIndex)})}
          content={tile.length === 2 ?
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
    )
}

export default Board