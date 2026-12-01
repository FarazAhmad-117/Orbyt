import { ImageResponse } from "next/og";

// The preview shown when a link to the site is shared. Drawn from the brand colours (forest, lime); it uses
// the renderer's default sans-serif, so it is close to the site's look but not the brand typeface.
export const alt = "Orbyt: keep every lead in orbit";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const FOREST = "#003C25";
const LIME = "#CCF541";

export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        overflow: "hidden",
        background: FOREST,
        color: "white",
        fontFamily: "sans-serif",
      }}
    >
      {/* Two dashed orbits, with a lime dot riding the outer one. */}
      <div
        style={{
          position: "absolute",
          right: -170,
          top: -90,
          width: 820,
          height: 820,
          borderRadius: 820,
          border: "2px dashed rgba(255,255,255,0.22)",
          display: "flex",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: -20,
          top: 60,
          width: 520,
          height: 520,
          borderRadius: 520,
          border: "2px dashed rgba(255,255,255,0.22)",
          display: "flex",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 125,
          top: 106,
          width: 34,
          height: 34,
          borderRadius: 34,
          background: LIME,
          display: "flex",
        }}
      />

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          width: "100%",
          height: "100%",
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: 52,
            letterSpacing: -2,
            WebkitTextStroke: "2px white",
          }}
        >
          orbyt
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {/* The renderer bundles one regular weight only, so a stroke stands in for the bold headline. */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 112,
              lineHeight: 1,
              letterSpacing: -4,
              WebkitTextStroke: "3px white",
            }}
          >
            <div style={{ display: "flex" }}>Keep every lead</div>
            <div style={{ display: "flex" }}>
              <span>in&nbsp;</span>
              <span style={{ color: LIME, WebkitTextStroke: `3px ${LIME}` }}>
                orbit.
              </span>
            </div>
          </div>
          <div
            style={{
              marginTop: 32,
              maxWidth: 760,
              fontSize: 30,
              lineHeight: 1.35,
              color: "rgba(255,255,255,0.78)",
            }}
          >
            Open-source CRM, cold email, inbox, workflows and AI agents. Yours
            to host.
          </div>
        </div>
      </div>
    </div>,
    { ...size },
  );
}
