import { ImageResponse } from "next/og";

export const alt = "Raqam AI, a money assistant that speaks Urdu";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Latin text only: the image renderer does not join Urdu letters correctly.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#0B3B26",
          color: "#FFFFFF",
        }}
      >
        <div style={{ display: "flex", fontSize: 34, letterSpacing: 8, color: "#E8B931" }}>
          RAQAM AI
        </div>
        <div style={{ display: "flex", fontSize: 84, lineHeight: 1.1, maxWidth: 960 }}>
          Talk to your money in your own language
        </div>
        <div style={{ display: "flex", fontSize: 34, color: "#B9CFC1" }}>
          An Urdu money assistant for budgets, goals and spending
        </div>
      </div>
    ),
    size,
  );
}
