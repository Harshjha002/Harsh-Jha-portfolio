import { ImageResponse } from "next/og";
import { profile } from "@/lib/profile";

export const alt = `${profile.name}, ${profile.role}: ${profile.hero.heading}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  const rows = [
    ["DEBIT", "Account A", "₹250.00"],
    ["CREDIT", "Account B", "₹250.00"],
  ];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0C0B0B",
          color: "#F2EDE6",
          padding: "64px 72px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 26, color: "#A39C93", letterSpacing: 2 }}>
            {`${profile.name.toUpperCase()} · ${profile.role.toUpperCase()}`}
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 72, fontWeight: 700, lineHeight: 1.05, maxWidth: 980 }}>
            {profile.hero.heading}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", borderTop: "3px solid #F2EDE6" }}>
          {rows.map(([type, account, amount]) => (
            <div
              key={type}
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 28,
                padding: "14px 0",
                borderBottom: "1px solid #2B2826",
              }}
            >
              <span style={{ width: 260 }}>{account}</span>
              <span style={{ width: 200, color: "#F2EDE6" }}>{type}</span>
              <span>{amount}</span>
            </div>
          ))}
          <div style={{ display: "flex", marginTop: 14, fontSize: 24, color: "#F2EDE6" }}>
            Balanced: debits equal credits
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
