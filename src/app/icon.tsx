import { ImageResponse } from "next/og";
import { LOGO_PATHS } from "@/lib/logo-paths";

// Favicon: the pixel logo at 1:1 on an ink square. Next.js renders
// this at build time and auto-injects <link rel="icon"> into <head>.
//
// This route takes precedence over src/app/favicon.ico, which is the
// Next.js default and can stay on disk harmlessly (or be removed).

export const runtime = "edge";
export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#25282b",
          borderRadius: 6,
        }}
      >
        <svg width="28" height="18" viewBox="0 0 28 18" fill="#ffffff" shapeRendering="crispEdges">
          <path d={LOGO_PATHS.body} />
          <path opacity="0.45" d={LOGO_PATHS.shade} />
        </svg>
      </div>
    ),
    { ...size },
  );
}
