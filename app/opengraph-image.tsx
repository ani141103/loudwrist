import { ImageResponse } from "next/og";

export const alt = "LOUDWRIST LW-01, a fictional streetwear smartwatch concept";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    padding: 80,
                    background: "#ff4d00",
                    color: "#0a0a0a",
                    fontSize: 170,
                    fontWeight: 900,
                }}
            >
                <div
                    style={{
                        display: "flex",
                        alignSelf: "flex-start",
                        fontSize: 36,
                        background: "#d9ff00",
                        padding: "8px 20px",
                        border: "4px solid #0a0a0a",
                    }}
                >
                    LW-01 // DROP 01
                </div>
                LOUDWRIST
                <div style={{ display: "flex", fontSize: 40, fontWeight: 700 }}>
                    Fictional streetwear smartwatch concept
                </div>
            </div>
        ),
        size
    );
}