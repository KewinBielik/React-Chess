
export function checkMove(origin, destination, onMove, chessBoard, lastMove){
    
    function canPawnMove(){

        function canEnPassant() {
          console.log(lastMove);
          if (chessBoard[lastMove.current.destination.row][lastMove.current.destination.column][1] === "P") {
            if (lastMove.current.origin.row - forwardDirection === destination.row && lastMove.current.destination.column === destination.column ) {
              console.log("En passant possible");
              return true;
            }
          } 
          console.log("En passant not possible");
          return false;
        }
        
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
        } else if (Math.abs(origin.column - destination.column) === 1) {
          
          if (lastMove.current !== null && !isCapture){
            return canEnPassant();
          }
          
          console.log("Pawn captures - legal if there is a piece to capture")
          return isCapture;
        } else {
          console.log("Illegal pawn move")
          return false;
        }
          
        
        console.log("Unchecked move");
        return true;
      }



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