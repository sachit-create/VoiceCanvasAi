type RectangleShape = {
  id: string;
  type: "rectangle";
  x: number;
  y: number;
  width: number;
  height: number;
};

type CircleShape = {
  id: string;
  type: "circle";
  cx: number;
  cy: number;
  radius: number;
};

type LineShape = {
  id: string;
  type: "line";
  x1: number;
  y1: number;
  x2: number;
  y2: number;
};

type PencilShape = {
    id: string;
    type: "pencil";
    points: Array<[number,number]>;
}


export type Shape = RectangleShape | CircleShape | LineShape | PencilShape;

export type SelectedShape = {
  id: string;
}