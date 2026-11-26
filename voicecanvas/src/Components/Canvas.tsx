import { useState, type Dispatch, type SetStateAction, useEffect } from "react";
import type { Shape } from "../types/shapes";


type CanvasProps = {
  shapes: Shape[];
  isDrawing: boolean;
  setIsDrawing: (flag: boolean) => void;
  setShapes: Dispatch<SetStateAction<Shape[]>>;
  selectedTool: string;
};

const Canvas = ({
  isDrawing,
  shapes,
  setIsDrawing,
  setShapes,
  selectedTool,
}: CanvasProps) => {
  const [draft, setDraft] = useState<Shape | null>(null);
  const [startPointLocal, setStartPointLocal] = useState<[number, number]>([
    0, 0,
  ]);

  useEffect(() => {
    if (!isDrawing) {
      setDraft(null);
    }
  }, [isDrawing]);

  return (
    <>
      <svg
        viewBox="0 0 1000 600"
        className="bg-white h-full w-full border-2 border-black rounded-lg"
        preserveAspectRatio="xMidYMid meet"
        onPointerDown={(event) => {
          if (
            selectedTool !== "Rectangle" &&
            selectedTool !== "Circle" &&
            selectedTool !== "Line" &&
            selectedTool !== "Pencil"
          ) {
            return;
          }

          const svg = event.currentTarget;
          const rect = svg.getBoundingClientRect();

          svg.setPointerCapture(event.pointerId);

          // Convert mouse position into SVG coordinates
          const width = svg.clientWidth;
          const height = svg.clientHeight;

          const scale = Math.min(width / 1000, height / 600);

          const offsetX = (width - 1000 * scale) / 2;
          const offsetY = (height - 600 * scale) / 2;

          const x =
            (event.clientX - rect.left - svg.clientLeft - offsetX) / scale;

          const y =
            (event.clientY - rect.top - svg.clientTop - offsetY) / scale;

          setStartPointLocal([x, y]);
          setIsDrawing(true);

          if (selectedTool === "Rectangle") {
            setDraft({
              id: crypto.randomUUID(),
              type: "rectangle",
              x,
              y,
              width: 0,
              height: 0,
            });
          }

          if (selectedTool === "Circle") {
            setDraft({
              id: crypto.randomUUID(),
              type: "circle",
              cx: x,
              cy: y,
              radius: 0,
            });
          }

          if (selectedTool === "Line") {
            setDraft({
              id: crypto.randomUUID(),
              type: "line",
              x1: x,
              y1: y,
              x2: x,
              y2: y,
            });
          }

          if (selectedTool === "Pencil") {
            setDraft({
              id: crypto.randomUUID(),
              type: "pencil",
              points: [[x, y]],
            });
          }
        }}
        onPointerUp={() => {
          if (!isDrawing) return;

          if (draft !== null) {
            if (draft.type === "rectangle") {
              if (draft.width > 2 && draft.height > 2) {
                setShapes((previousShapes) => [...previousShapes, draft]);
              }
            } else if (draft.type === "circle") {
              if (draft.radius > 2) {
                setShapes((previousShapes) => [...previousShapes, draft]);
              }
            } else if (draft.type === "line") {
              if (Math.hypot(draft.x2 - draft.x1, draft.y2 - draft.y1) > 2) {
                setShapes((previousShapes) => [...previousShapes, draft]);
              }
            } else if (draft.type === "pencil") {
              if (draft.points.length > 1) {
                setShapes((previousShapes) => [...previousShapes, draft]);
              }
            }
          }

          setDraft(null);
          setIsDrawing(false);
        }}
        onPointerMove={(event) => {
          if (!isDrawing) return;

          const svg = event.currentTarget;
          const rect = svg.getBoundingClientRect();

          // Convert mouse position into SVG coordinates
          const width = svg.clientWidth;
          const height = svg.clientHeight;

          const scale = Math.min(width / 1000, height / 600);

          const offsetX = (width - 1000 * scale) / 2;
          const offsetY = (height - 600 * scale) / 2;

          const x =
            (event.clientX - rect.left - svg.clientLeft - offsetX) / scale;

          const y =
            (event.clientY - rect.top - svg.clientTop - offsetY) / scale;

          if (draft !== null) {
            const [startX, startY] = startPointLocal;

            if (draft.type === "rectangle") {
              const newWidth = Math.abs(x - startX);
              const newHeight = Math.abs(y - startY);

              setDraft((current) => {
                if (!current || current.type !== "rectangle") return current;

                return {
                  ...current,
                  x: Math.min(startX, x),
                  y: Math.min(startY, y),
                  height: newHeight,
                  width: newWidth,
                };
              });
            } else if (draft.type === "circle") {
              const cx = startX;
              const cy = startY;

              const radius = Math.sqrt(
                Math.pow(x - startX, 2) + Math.pow(y - startY, 2),
              );

              setDraft((current) => {
                if (!current || current.type !== "circle") return current;

                return {
                  ...current,
                  cx,
                  cy,
                  radius,
                };
              });
            } else if (draft.type === "line") {
              setDraft((current) => {
                if (!current || current.type !== "line") return current;

                return {
                  ...current,
                  x2: x,
                  y2: y,
                };
              });
            } else if (draft.type === "pencil") {
              setDraft((current) => {
                if (!current || current.type !== "pencil") return current;

                return {
                  ...current,
                  points: [...current.points, [x, y]],
                };
              });
            }
          }
        }}
        onPointerCancel={() => {
          setIsDrawing(false);
        }}
      >
        {shapes.map((shape) => {
          if (shape.type === "rectangle") {
            return (
              <rect
                key={shape.id}
                x={shape.x}
                y={shape.y}
                width={shape.width}
                height={shape.height}
                stroke="black"
                fill="none"
              />
            );
          }

          if (shape.type === "circle") {
            return (
              <circle
                key={shape.id}
                cx={shape.cx}
                cy={shape.cy}
                r={shape.radius}
                stroke="black"
                fill="none"
              />
            );
          }

          if (shape.type === "line") {
            return (
              <line
                key={shape.id}
                x1={shape.x1}
                y1={shape.y1}
                x2={shape.x2}
                y2={shape.y2}
                stroke="black"
                strokeLinecap="round"
              />
            );
          }

          if (shape.type === "pencil") {
            return (
              <polyline
                key={shape.id}
                points={shape.points.map((point) => point.join(",")).join(" ")}
                strokeLinecap="round"
                strokeLinejoin="round"
                stroke="black"
                fill="none"
              />
            );
          }
          return null;
        })}

        {draft?.type === "rectangle" && (
          <rect
            key={draft.id}
            x={draft.x}
            y={draft.y}
            width={draft.width}
            height={draft.height}
            stroke="blue"
            fill="none"
          />
        )}

        {draft?.type === "circle" && (
          <circle
            key={draft.id}
            cx={draft.cx}
            cy={draft.cy}
            r={draft.radius}
            stroke="blue"
            fill="none"
          />
        )}

        {draft?.type === "line" && (
          <line
            key={draft.id}
            x1={draft.x1}
            y1={draft.y1}
            x2={draft.x2}
            y2={draft.y2}
            stroke="blue"
            strokeLinecap="round"
          />
        )}

        {draft?.type === "pencil" && (
          <polyline 
          key={draft.id}
          points={draft.points.map((point) => point.join(",")).join(" ")}
          stroke="blue"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"/>
        )}
      </svg>
    </>
  );
};

export default Canvas;
