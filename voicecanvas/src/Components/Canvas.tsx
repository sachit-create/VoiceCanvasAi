
import {
  useState,
  type Dispatch,
  type SetStateAction,
  useEffect,
} from "react";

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

type Shape = RectangleShape | CircleShape;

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
  const [startPointLocal, setStartPointLocal] = useState<[number, number]>([0, 0]);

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
          if (selectedTool !== "Rectangle" && selectedTool !== "Circle") {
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
                Math.pow(x - startX, 2) + Math.pow(y - startY, 2)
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
      </svg>
    </>
  );
};

export default Canvas;
