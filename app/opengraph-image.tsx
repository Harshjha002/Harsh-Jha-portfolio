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
          background: "#F4F7F5",
          color: "#14211B",
          padding: "64px 72px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 26, color: "#55645C", letterSpacing: 2 }}>
            {`${profile.name.toUpperCase()} · ${profile.role.toUpperCase()}`}
          </div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 72, fontWeight: 700, lineHeight: 1.05, maxWidth: 980 }}>
            {profile.hero.heading}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", borderTop: "3px solid #14211B" }}>
          {rows.map(([type, account, amount]) => (
            <div
              key={type}
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 28,
                padding: "14px 0",
                borderBottom: "1px solid #CFD9D3",
              }}
            >
              <span style={{ width: 260 }}>{account}</span>
              <span style={{ width: 200, color: type === "CREDIT" ? "#0B6B4B" : "#14211B" }}>{type}</span>
              <span>{amount}</span>
            </div>
          ))}
          <div style={{ display: "flex", marginTop: 14, fontSize: 24, color: "#0B6B4B" }}>
            Balanced: debits equal credits
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
