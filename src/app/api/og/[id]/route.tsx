import { ImageResponse } from "next/og";
import { getSession } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const session = await getSession(id);

  const brandName = session?.brandName ?? "Your Brand";
  const badge = session?.verdict?.archetypeBadge ?? "45-SEC BRAND BLIND TEST";
  const title =
    session?.verdict?.archetypeTitle ?? "Can You Spot Your Own Brand?";
  const roast =
    session?.verdict?.roastSummary ??
    "Three unlabeled lines. One real brand voice. Two impostors. Test your ego in 45 seconds.";

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FFF7EC",
          color: "#121212",
          padding: "56px",
          border: "16px solid #121212",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              backgroundColor: "#FF2E3B",
              color: "#FFF7EC",
              padding: "10px 22px",
              fontSize: "24px",
              fontWeight: 800,
              border: "4px solid #121212",
              letterSpacing: "1px",
            }}
          >
            {badge}
          </div>
          <div
            style={{
              fontSize: "24px",
              fontWeight: 700,
              color: "#121212",
            }}
          >
            JAMMIE&apos;S JIM JAM
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div
            style={{
              fontSize: "30px",
              fontWeight: 700,
              textTransform: "uppercase",
              color: "#FF2E3B",
            }}
          >
            {brandName}
          </div>
          <div
            style={{
              fontSize: "64px",
              fontWeight: 900,
              lineHeight: 1.05,
              letterSpacing: "-1.5px",
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: "28px",
              lineHeight: 1.35,
              color: "#2C2C2C",
              maxWidth: "980px",
            }}
          >
            {roast}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "4px solid #121212",
            paddingTop: "20px",
          }}
        >
          <div style={{ fontSize: "24px", fontWeight: 800 }}>
            Think you can spot your own brand? →
          </div>
          <div
            style={{
              display: "flex",
              backgroundColor: "#D7FF3F",
              padding: "8px 18px",
              border: "3px solid #121212",
              fontSize: "22px",
              fontWeight: 800,
            }}
          >
            Made with Jammie
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
