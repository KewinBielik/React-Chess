import { checkMove } from "./moves";
import { describe, it , expect } from "vitest";

const testingBoard = [
    ["E", "E", "E", "E", "E", "E", "E", "E",],
    ["E", "E", "E", "E", "WP", "E", "E", "E",],
    ["E", "E", "E", "E", "E", "E", "E", "E",],
    ["E", "E", "E", "E", "E", "E", "E", "E",],
    ["E", "E", "E", "E", "E", "E", "E", "E",],
    ["E", "E", "E", "E", "E", "E", "E", "E",],
    ["E", "E", "E", "E", "E", "E", "E", "E",],
    ["E", "E", "E", "E", "E", "E", "E", "E",]
  ]

  describe("Pawn Moves", () => {
    const origin = {row: 1, column: 4};
    
    it ("can move forward one square", () => {
        const destination = {row: 2, column: 4};
        expect(checkMove(origin, destination, testingBoard, [])).toBe(true);
    }) 

    it ("can move forward two squares from starting position", () => {
        const destination = {row: 3, column: 4};
        expect(checkMove(origin, destination, testingBoard, [])).toBe(true);    
    })

    it ("cannot move more than 2 squares", () => {
        const destination = {row: 4, column: 4};
        expect(checkMove(origin, destination, testingBoard, [])).toBe(false);
    })
})