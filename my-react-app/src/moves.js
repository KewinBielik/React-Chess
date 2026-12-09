export function isChecked(king, chessBoard) {
 
  function isAttacked() {
    if (scanningTile) {
      if (chessBoard[scanningTile.row][scanningTile.column] !== kingColor) {
        if(checkMove(scanningTile, king, chessBoard, null)){
          return true;
        }
      }
    }  
  }
 
  const kingColor = chessBoard[king.row][king.column][1];
  let isChecked = false;

  let scanningTile = scanRow(king, {row: king.row, column: 0});
  if (isAttacked()) return true;
  
  scanningTile = scanRow(king, {row: king.row, column: 7});
  if (isAttacked()) return true;

  scanningTile = scanColumn(king, {row: 0, column: king.column});
  if (isAttacked()) return true;

  scanningTile = scanColumn(king, {row: 7, column: king.column});
  if (isAttacked()) return true;
}


export function isEnPassant(destination, lastMove) {
    
    if (!lastMove){
        console.log("First move of the game, no need to check en passant") 
        return false;
    }
    
    if (lastMove.piece[1] !== "P"){
        return false;
    } 
    
    const distance = lastMove.destination.row - lastMove.origin.row; 

    if (Math.abs(distance) !== 2) {
        return false;
    } else if (destination.row ===  lastMove.destination.row + (-1/2 * distance) && destination.column === lastMove.destination.column)
    {
        return true;
    }
}


function scanColumn(origin, destination, chessBoard) {
        
  const direction = origin.row < destination.row ? 1 : -1;

  for (let i = origin.row + direction; i !== destination.row; i += direction) {
      if (chessBoard[i][origin.column] !== "E")
      {
          console.log("column not clear");
          const ocupiedTile = {row: i, column: origin.column};
          return ocupiedTile;
      }
  }
  return null;
}

function scanRow(origin, destination, chessBoard) {
        
  const direction = origin.column < destination.column ? 1 : -1;

  for (let i = origin.column + direction; i !== destination.column; i += direction) {
      if (chessBoard[origin.row][i] !== "E")
      {
          console.log("row not clear");
          const ocupiedTile = {row: origin.row, column: i};
          return ocupiedTile
      }
  }
  return null;

}

// function assumes that the diagonal is correct.
function scanDiagonal(origin, destination, chessBoard) {
  const rowDirection = origin.row < destination.row ? 1: -1;
  const columnDirection = origin.column < destination.column ? 1: -1;

  for (let scanningTile = {row: origin.row + rowDirection, column: origin.column + columnDirection};
    scanningTile.row !== destination.row; 
    scanningTile.row += rowDirection, scanningTile.column += columnDirection
  ) {
    if (chessBoard[scanningTile.row][scanningTile.column] !== "E") {
      console.log("diagonal not clear");
      return scanningTile;
    }
  }
  return null;
}



export function checkMove(origin, destination, chessBoard, lastMove){
    

    function canPawnMove(){
        
        const onMove = chessBoard[origin.row][origin.column][0];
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
        } else if (Math.abs(origin.column - destination.column) === 1 && distance === 1) {
          
          if (lastMove !== null && !isCapture){
            return isEnPassant(destination, lastMove);
          }
          
          console.log("Pawn captures - legal if there is a piece to capture")
          return isCapture;
        } else {
          console.log("Illegal pawn move")
          return false;
        }
      }

    function canRookMove() {
        if (origin.row === destination.row) { // Moving left or right
            const somethingIsBlocking = scanRow(origin, destination, chessBoard);
            if (somethingIsBlocking) {
              console.log("Rook row move, can't jump over");
              return false;
            } else {
              return true;
            }
        } else if ( origin.column === destination.column) { // Moving up or down
            const somethingIsBlocking = scanColumn(origin, destination, chessBoard);
            if (somethingIsBlocking) {
              console.log("Rook column move, can't jump over");
              return false;
            } else {
              return true;
            }
        } else { // Diagonal move attempt
            console.log("Rooks can't move diagonally");
            return false;
        }
    }

    function canBishopMove() {
      
      const rowDiff = Math.abs(destination.row - origin.row);
      const columnDiff = Math.abs(destination.column - origin.column);
      if (rowDiff === columnDiff) {
        console.log("scan diagonal");
        const somethingIsBlocking = scanDiagonal(origin, destination, chessBoard);
        if (somethingIsBlocking) {
          return false;
        } else {
          return true;
        }
      } else {
        console.log("not a straight diagonal");
        return false;
      }
    }

    function canKingMove() {

      const rowDiff = Math.abs(destination.row - origin.row);
      const columnDiff = Math.abs(destination.column - origin.column);

      if (rowDiff > 1 || columnDiff > 1) {
        console.log("King cant move so far");
        return false
      } else {
        return canBishopMove() || canRookMove();
      }

    }

    function canKnightMove() {

      const rowDiff = Math.abs(destination.row - origin.row);
      const columnDiff = Math.abs(destination.column - origin.column);

      if (rowDiff === 2 && columnDiff === 1) {
        console.log("legal Knight move");
      } else if (rowDiff === 1 && columnDiff === 2) {
        console.log("legal Knight move");
      } else {
        console.log("illegal knight move");
        return false;
      }
      return true;
    }


    // Refuse moving the piece in the same place or capturing own pieces
    if (origin.row === destination.row && origin.column === destination.column){
      console.log("moving in place, not legal");
      return false;
    } else if (onMove === chessBoard[destination.row][destination.column][0]) {
      console.log("cant capture own pieces");
      return false;
    } 
    
    
    const piece = chessBoard[origin.row][origin.column];
    if (piece[1]==="P"){
      return canPawnMove();
    } else if (piece[1]==="R") {
      return canRookMove();
    } else if (piece[1]==="N") {
      return canKnightMove();
    } else if (piece[1]==="B") {
      return canBishopMove();
    } else if (piece[1]==="K") {
      return canKingMove();
    } else if (piece[1]==="Q") {
      return canRookMove() || canBishopMove();
    }
    return true;
  }