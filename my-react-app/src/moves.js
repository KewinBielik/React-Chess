export function isChecked(king, chessBoard) {
 
  function isAttackedFrom(tile) {
    // console.log(`checking if king is attacked from ${tile.row + " " + tile.column}`);
    if (tile) {
      if (tile.row < 0 || tile.row > 7 || tile.column < 0 || tile.column > 7) return false;

      if (chessBoard[tile.row][tile.column][0] !== kingColor &&
        chessBoard[tile.row][tile.column][0] !== "E"
      ) {

        if(checkMove(tile, king, chessBoard, [null])){
          // console.log("attacked from this tile:");
          // console.log(tile);
          return true;
        }
      }
    }
    // console.log("not attacked");
    return false;  
  }
  


  const kingColor = chessBoard[king.row][king.column][0];
  // console.log(`begin check for ${kingColor} king`);

  // ROWS AND COLLUMNS SCANS

  let target = {row: king.row, column: 0};
  let scannedTile = scanRow(king, target, chessBoard);
  if (!scannedTile) scannedTile = target;
  if (isAttackedFrom(scannedTile)) return true;
  
  target = {row:king.row, column: 7};
  scannedTile = scanRow(king, target, chessBoard);  
  if (!scannedTile) scannedTile = target;
  if (isAttackedFrom(scannedTile)) return true;

  target = {row: 0, column: king.column};
  scannedTile = scanColumn(king, target, chessBoard);
  if (!scannedTile) scannedTile = target;
  if (isAttackedFrom(scannedTile)) return true;  

  target = {row: 7, column: king.column}
  scannedTile = scanColumn(king, target, chessBoard);
  if (!scannedTile) scannedTile = target;
  if (isAttackedFrom(scannedTile)) return true;

  // DIAGONAL SCANS, its probably sub optimal but will do for now

  const distanceRight = 7 - king.column;
  const distanceUp = 7 - king.row;

  //Bottom Left
  const difference = Math.abs(king.row - king.column);
  king.row >= king.column ? 
  target = {row: difference, column: 0} : 
  target = {row: 0, column: difference}
  
  scannedTile = scanDiagonal(king, target, chessBoard);
  if (!scannedTile) scannedTile = target;
  if(isAttackedFrom(scannedTile)) return true; 

  //Top left
  distanceUp >= king.column ?
  target = {row: king.row + king.column, column: 0} :
  target = {row: 7, column: king.column - distanceUp} 
  
  scannedTile = scanDiagonal(king, target, chessBoard);
  if (!scannedTile) scannedTile = target;
  if(isAttackedFrom(scannedTile)) return true;

  //Top right
  distanceUp >= distanceRight ?
  target = {row: king.row + distanceRight, column: 7} :
  target = {row: 7, column: king.column + distanceUp}
  
  scannedTile = scanDiagonal(king, target, chessBoard);
  if (!scannedTile) scannedTile = target;
  if(isAttackedFrom(scannedTile)) return true;

  //Bottom right
  king.row >= distanceRight ?
  target = {row: king.row - distanceRight, column: 7} :
  target = {row: 0, column: king.column + king.row}
  
  scannedTile = scanDiagonal(king, target, chessBoard);
  if (!scannedTile) scannedTile = target;
  if(isAttackedFrom(scannedTile)) return true;


  // Knight scans:

  const possibleKnights = [
    {row: king.row + 2, column: king.column + 1},
    {row: king.row + 2, column: king.column - 1},
    {row: king.row - 2, column: king.column - 1},
    {row: king.row - 2, column: king.column + 1},
    {row: king.row + 1, column: king.column + 2},
    {row: king.row + 1, column: king.column - 2},
    {row: king.row - 1, column: king.column - 2},
    {row: king.row - 1, column: king.column + 2}
  ]

  return possibleKnights.some((tile) => isAttackedFrom(tile));


}

export function isMated(king, chessBoard, playedMoves) {
  
  const possibleKingMoves = [
    {row: king.row + 1, column: king.column},
    {row: king.row - 1, column: king.column},
    {row: king.row, column: king.column + 1},
    {row: king.row, column: king.column - 1},
    {row: king.row + 1, column: king.column + 1},
    {row: king.row + 1, column: king.column - 1},
    {row: king.row - 1, column: king.column + 1},
    {row: king.row - 1, column: king.column - 1},
  ]

  const kingCanMove = possibleKingMoves.some(destination => {
    const movePossible = checkMove(king, destination, chessBoard, []);
    if (movePossible) {
      let testBoard = chessBoard.map(row => [...row]);
      testBoard[destination.row][destination.column] = testBoard[king.row][king.column];
      testBoard[king.row][king.column] = "E";
      if(!isChecked(destination, testBoard)) {
        return true;
      } else {
      }
    }
  })

  if (kingCanMove) {
    return false;
  }

  const defendingColor = chessBoard[king.row][king.column][0];
  const defendingPieces = [];
  chessBoard.map((row, rowIndex) => {
    row.map((tile, columnIndex) => {
      if (tile[0] === defendingColor && tile[1] !== "K") {
        defendingPieces.push({row: rowIndex, column: columnIndex});
      }
    })
  });
  const canCaptureOrBlock = defendingPieces.some(piece => {
    return chessBoard.some((row, rowIndex) => {
      return row.some((tile, columnIndex) => {
        const destination = {row: rowIndex, column: columnIndex};
        if (checkMove(piece, destination, chessBoard, playedMoves)) {
          let testBoard = chessBoard.map(row => [...row]);
          testBoard = movePiece(piece, destination, testBoard, playedMoves.at(-1));
          if (!isChecked(king, testBoard)) {
            // console.log("THERE IS NO CHECK AFTER THIS MOVE!!!!");
            return true;
          } else {
          }
        }
      })  
    })
  });


  
  return !canCaptureOrBlock;

}

export function findKing(color, board) {
  const kingRow = board.findIndex(row => row.includes(color + "K"));
  return {row: kingRow, column: board[kingRow].indexOf(color + "K")};
}

export function isEnPassant(destination, lastMove) {
    
    if (!lastMove){
        // console.log("First move of the game, no need to check en passant") 
        return false;
    }
    
    if (lastMove.piece[1] !== "P"){
        return false;
    } 
    
    const distance = lastMove.destination.row - lastMove.origin.row; 

    if (Math.abs(distance) === 2 && 
      destination.row === lastMove.destination.row + (-1/2 * distance) && 
      destination.column === lastMove.destination.column) {
        return true;
    }
    return false;
}

export function movePiece(origin, destination, chessBoard, lastMove){
    // En Passant check
    const piece = chessBoard[origin.row][origin.column];
    if (piece[1] === "P") {
        if (isEnPassant(destination, lastMove)) {
          chessBoard[lastMove.destination.row][lastMove.destination.column] = "E";
          console.log("EN PASSANT DETECTED");
        }
    } 
    // Castle check
    else if (piece[1] === "K" && Math.abs(origin.column - destination.column) === 2) {
      if (origin.column < destination.column) {
        chessBoard[destination.row][7] = "E";
        chessBoard[destination.row][5] = piece[0] + "R";
      } else {
        chessBoard[destination.row][0] = "E";
        chessBoard[destination.row][3] = piece[0] + "R";
      }
    }
    
      
    // Move piece
    chessBoard[destination.row][destination.column] = chessBoard[origin.row][origin.column];
    chessBoard[origin.row][origin.column] = "E";

    return chessBoard;
  }


function scanColumn(origin, destination, chessBoard) {

  if (origin.row === destination.row){
    return null;
  }

  const direction = origin.row < destination.row ? 1 : -1;

  for (let i = origin.row + direction; i !== destination.row; i += direction) {
      if (chessBoard[i][origin.column] !== "E")
      {
          // console.log("column not clear");
          const ocupiedTile = {row: i, column: origin.column};
          return ocupiedTile;
      }
  }
  return null;
}

function scanRow(origin, destination, chessBoard) {

  if (origin.column === destination.column) {
    return null;
  }
        
  const direction = origin.column < destination.column ? 1 : -1;

  for (let i = origin.column + direction; i !== destination.column; i += direction) { 
      if (chessBoard[origin.row][i] !== "E")
      {
          // console.log("row not clear");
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
  
  
  for (let scannedTile = {row: origin.row + rowDirection, column: origin.column + columnDirection};
    scannedTile.row !== destination.row && scannedTile.column !== destination.column; 
    scannedTile.row += rowDirection, scannedTile.column += columnDirection
  ) {
    
    if (scannedTile.row < 0 || scannedTile.row > 7 || scannedTile.column < 0 || scannedTile.column > 7) return null;
    if (chessBoard[scannedTile.row][scannedTile.column] !== "E") {
      // console.log("diagonal not clear");
      return scannedTile;
    }
  }
  // console.log("diagonal clear");
  return null;
}



export function checkMove(origin, destination, chessBoard, playedMoves){
    

    function canPawnMove(){
        
        const forwardDirection = onMove === "W" ? 1 : -1;
        
        if ((destination.row - origin.row) * forwardDirection <= 0) {
          // console.log("Pawns cant move backwards (or on the same row)")
          return false;
        }
        
        const startingRow = onMove === "W" ? 1 : 6;
        const distance = (destination.row - origin.row) * forwardDirection;
        const isCapture = chessBoard[destination.row][destination.column] !== "E";
    
        if (origin.column === destination.column && !isCapture) { 
          if (distance > 2) {
            // console.log("Pawns can move up by 1 square (or 2 from the starting tile");
            return false;
          } else if (distance === 2) {
            // console.log("Pawn moves 2 squares up - legal if on starting row and if the line is clear")
            return origin.row === startingRow && chessBoard[destination.row - forwardDirection][destination.column] === "E";
          } else {
            // console.log("Pawn moves up by 1 square");
            return true;
          }
        } else if (Math.abs(origin.column - destination.column) === 1 && distance === 1) {
          
          if (lastMove !== null && !isCapture){
            return isEnPassant(destination, lastMove);
          }
          
          // console.log("Pawn captures - legal if there is a piece to capture")
          return isCapture;
        } else {
          // console.log("Illegal pawn move")
          return false;
        }
      }

    function canRookMove() {
        if (origin.row === destination.row) { // Moving left or right
            const somethingIsBlocking = scanRow(origin, destination, chessBoard);
            if (somethingIsBlocking) {
              // console.log("Rook row move, can't jump over");
              return false;
            } else {
              return true;
            }
        } else if ( origin.column === destination.column) { // Moving up or down
            const somethingIsBlocking = scanColumn(origin, destination, chessBoard);
            if (somethingIsBlocking) {
              // console.log("Rook column move, can't jump over");
              return false;
            } else {
              return true;
            }
        } else { // Diagonal move attempt
            // console.log("Rooks can't move diagonally");
            return false;
        }
    }

    function canBishopMove() {
      
      const rowDiff = Math.abs(destination.row - origin.row);
      const columnDiff = Math.abs(destination.column - origin.column);
      if (rowDiff === columnDiff) {
        const somethingIsBlocking = scanDiagonal(origin, destination, chessBoard);
        if (somethingIsBlocking) {
          return false;
        } else {
          return true;
        }
      } else {
        // console.log("not a straight diagonal");
        return false;
      }
    }

    function canKingMove() {

      function canCastle() {

        if (isChecked(origin, chessBoard)) {
          // console.log("cant castle while checked");
          return false;
        }

        const anythingInPath = scanRow(origin, destination, chessBoard);
        if (anythingInPath) { 
          // console.log("castle path is blocked");
          return false;
        }

        let rook = {row: origin.row, column: 0};
        let path = [origin, {row: origin.row, column: 3}];

        if (destination.column > origin.column) {
          rook = {row: origin.row, column: 7};
          path = [origin, {row: origin.row, column: 5}];
        }

        if (haveMoved([origin, rook])) {
          // console.log("King or rook has moved already, queen side castle not possible");
          return false;
        }

        if (pathNotSafe(path)) {
          // console.log("castle path not safe");
          return false;
        }

        return true;
      }

      function haveMoved(pieces) {
        return playedMoves.some((move) => { 
          return pieces.some((piece)=>{
            return (move.origin.row === piece.row && move.origin.column === piece.column ||
            move.destination.row === piece.row && move.destination.column === piece.column)
        })});
      }

      function pathNotSafe(path) {
        
        
        const testBoard = chessBoard.map(row => [...row]);
        const king = testBoard[path[0].row][path[0].column];
        testBoard[path[0].row][path[0].column] = "E";

        path = path.slice(1);

        const pathIsAttacked = path.some(tile => {
          testBoard[tile.row][tile.column] = king;
          if (!isChecked(tile, testBoard)) {
            testBoard[tile.row][tile.column] = "E";
          } else {
            return true;
          }
        })

        return pathIsAttacked;

      }

      const rowDiff = Math.abs(destination.row - origin.row);
      const columnDiff = Math.abs(destination.column - origin.column);

      if (origin.column === 4 && columnDiff === 2 && rowDiff === 0 && 
        ((onMove === "W" && origin.row === 0) ||
        (onMove === "B" && origin.row === 7))) {
          return canCastle();
        }


      if (rowDiff > 1 || columnDiff > 1) {
        // console.log("King cant move so far");
        return false
      } else {
        return canBishopMove() || canRookMove();
      }

    }

    function canKnightMove() {
      const rowDiff = Math.abs(destination.row - origin.row);
      const columnDiff = Math.abs(destination.column - origin.column);

      if (rowDiff === 2 && columnDiff === 1) {
        // console.log("legal Knight move");
        return true;
      } else if (rowDiff === 1 && columnDiff === 2) {
        // console.log("legal Knight move");
        return true;
      } else {
        // console.log("illegal knight move");
        return false;
      }
    }

    // Out of map move
    if (destination.row > 7 || destination.row < 0 || destination.column > 7 || destination.column < 0) {
      return false;
    }

    if (chessBoard[origin.row][origin.column] === "P") {
      // console.log("Promotion tile in checkMove");
      return false;
    }

    const lastMove = playedMoves.at(-1);
    const onMove = chessBoard[origin.row][origin.column][0];

    // Refuse moving the piece in the same place or capturing own pieces
    if (origin.row === destination.row && origin.column === destination.column){
      // console.log("moving in place, not legal");
      return false;
    } else if (onMove === chessBoard[destination.row][destination.column][0]) {
      // console.log("cant capture own pieces");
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
    return false;
  }