import { ImageResponse } from "next/og";

export const alt = "Wei Kyllang by day. Stars by night.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "68px 76px",
          background:
            "radial-gradient(ellipse at 78% 24%, #f2b632 0, transparent 17%), linear-gradient(145deg, #446c59 0%, #1f4d3a 49%, #0b1530 100%)",
          color: "#f7f3ea",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            color: "#bceed3",
            fontFamily: "Arial, sans-serif",
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: 4,
          }}
        >
          <span style={{ display: "flex", width: 38, height: 38, border: "1px solid #bceed3", borderRadius: 40 }} />
          LAITMAWROH RAMKHENG IVCS
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
          <div style={{ fontSize: 77, lineHeight: 1.02, letterSpacing: -3 }}>
            Wei Kyllang by day.
          </div>
          <div style={{ color: "#f2c65f", fontSize: 77, lineHeight: 1.02, letterSpacing: -3 }}>
            Stars by night.
          </div>
          <div
            style={{
              marginTop: 16,
              color: "rgba(247,243,234,.78)",
              fontFamily: "Arial, sans-serif",
              fontSize: 23,
            }}
          >
            A village-led waterfall trail near Shillong.
          </div>
        </div>
        <div
          style={{
            alignSelf: "flex-end",
            color: "#bceed3",
            fontFamily: "Arial, sans-serif",
            fontSize: 13,
            letterSpacing: 3,
          }}
        >
          HILLS · WATER · HOME
        </div>
      </div>
    ),
    { ...size },
  );
}
