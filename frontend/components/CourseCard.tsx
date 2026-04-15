"use client";

import { useState } from "react";

const CATEGORY_COLORS: Record<string, { bg: string; accent: string; badge: string }> = {
  default:     { bg: "rgba(56, 139, 253, 0.08)",  accent: "#388BFD", badge: "rgba(56,139,253,0.18)"  },
  programming: { bg: "rgba(56, 139, 253, 0.08)",  accent: "#388BFD", badge: "rgba(56,139,253,0.18)"  },
  design:      { bg: "rgba(163, 94, 234, 0.08)",  accent: "#A35EEA", badge: "rgba(163,94,234,0.18)"  },
  data:        { bg: "rgba(52, 211, 153, 0.08)",  accent: "#34D399", badge: "rgba(52,211,153,0.18)"  },
  business:    { bg: "rgba(251, 191, 36, 0.08)",  accent: "#FBBF24", badge: "rgba(251,191,36,0.18)"  },
  security:    { bg: "rgba(248, 113, 113, 0.08)", accent: "#F87171", badge: "rgba(248,113,113,0.18)" },
  ai:          { bg: "rgba(52, 211, 153, 0.08)",  accent: "#34D399", badge: "rgba(52,211,153,0.18)"  },
};

function getCategoryColor(category: string) {
  const key = Object.keys(CATEGORY_COLORS).find((k) =>
    category.toLowerCase().includes(k)
  );
  return CATEGORY_COLORS[key ?? "default"];
}

function CategoryIcon({ category }: { category: string }) {
  const icons: Record<string, string> = {
    programming: "⟨/⟩",
    design: "◈",
    data: "⬡",
    business: "◈",
    security: "⬡",
    ai: "◈",
    default: "⟨/⟩",
  };
  const key = Object.keys(icons).find((k) => category.toLowerCase().includes(k));
  return <span style={{ fontFamily: "monospace", fontSize: "22px", letterSpacing: "-1px" }}>{icons[key ?? "default"]}</span>;
}

export default function CourseCard({
  title,
  category,
}: {
  title: string;
  category: string;
}) {
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const colors = getCategoryColor(category);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&family=JetBrains+Mono:wght@400;600&display=swap');

        .course-card-btn {
          all: unset;
          display: block;
          width: 100%;
          text-align: center;
          cursor: pointer;
          box-sizing: border-box;
        }
        .course-card-btn:focus-visible {
          outline: 2px solid #388BFD;
          outline-offset: 2px;
          border-radius: 12px;
        }
      `}</style>

      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => { setHovered(false); setPressed(false); }}
        onMouseDown={() => setPressed(true)}
        onMouseUp={() => setPressed(false)}
        style={{
          position: "relative",
          background: "linear-gradient(145deg, #0D1526 0%, #0B1220 100%)",
          border: hovered
            ? `1px solid ${colors.accent}55`
            : "1px solid rgba(255,255,255,0.06)",
          borderRadius: "20px",
          padding: "0",
          overflow: "hidden",
          transform: hovered
            ? pressed ? "translateY(0px) scale(0.99)" : "translateY(-4px)"
            : "translateY(0px)",
          transition: "transform 0.22s cubic-bezier(0.34,1.56,0.64,1), border-color 0.2s ease, box-shadow 0.2s ease",
          boxShadow: hovered
            ? `0 20px 40px rgba(0,0,0,0.4), 0 0 0 1px ${colors.accent}22, inset 0 1px 0 rgba(255,255,255,0.06)`
            : "0 4px 12px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.04)",
          cursor: "default",
          fontFamily: "'DM Sans', sans-serif",
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        {/* Glow streak */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: "10%",
            right: "10%",
            height: "1px",
            background: hovered
              ? `linear-gradient(90deg, transparent, ${colors.accent}88, transparent)`
              : "transparent",
            transition: "background 0.3s ease",
          }}
        />

        {/* Header banner */}
        <div
          style={{
            background: hovered
              ? `linear-gradient(135deg, ${colors.bg} 0%, rgba(255,255,255,0.02) 100%)`
              : `linear-gradient(135deg, rgba(255,255,255,0.02) 0%, rgba(255,255,255,0.01) 100%)`,
            borderBottom: "1px solid rgba(255,255,255,0.05)",
            padding: "28px 24px 24px",
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            transition: "background 0.25s ease",
          }}
        >
          {/* Icon circle */}
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "14px",
              background: colors.badge,
              border: `1px solid ${colors.accent}44`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: colors.accent,
              flexShrink: 0,
              transition: "transform 0.2s ease",
              transform: hovered ? "rotate(6deg) scale(1.08)" : "rotate(0deg) scale(1)",
            }}
          >
            <CategoryIcon category={category} />
          </div>

          {/* Category badge */}
          <span
            style={{
              background: colors.badge,
              color: colors.accent,
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: "9px",
              fontWeight: 600,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              padding: "5px 10px",
              borderRadius: "6px",
              border: `1px solid ${colors.accent}33`,
            }}
          >
            {category}
          </span>
        </div>

        {/* Body */}
        <div style={{ padding: "20px 24px 24px" }}>
          <h3
            style={{
              fontFamily: "'Syne', sans-serif",
              fontSize: "17px",
              fontWeight: 700,
              color: "#F1F5FD",
              margin: "0 0 6px",
              lineHeight: 1.3,
              letterSpacing: "-0.02em",
              textTransform: "capitalize",
            }}
          >
            {title.replace(/-/g, " ")}
          </h3>

          <p
            style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: "12px",
              fontWeight: 400,
              color: "rgba(148,163,184,0.8)",
              margin: "0 0 20px",
              letterSpacing: "0.01em",
            }}
          >
            Professional Skill Certification
          </p>

          {/* Divider */}
          <div
            style={{
              height: "1px",
              background: "rgba(255,255,255,0.05)",
              marginBottom: "20px",
            }}
          />

          {/* Enroll button */}
          <button
            className="course-card-btn"
            style={{
              padding: "12px 20px",
              borderRadius: "12px",
              background: hovered
                ? `linear-gradient(135deg, ${colors.accent} 0%, ${colors.accent}CC 100%)`
                : "rgba(255,255,255,0.05)",
              border: hovered
                ? `1px solid ${colors.accent}`
                : "1px solid rgba(255,255,255,0.1)",
              color: hovered ? "#fff" : "rgba(148,163,184,0.9)",
              fontFamily: "'Syne', sans-serif",
              fontSize: "13px",
              fontWeight: 700,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
              transition: "all 0.2s ease",
              boxShadow: hovered ? `0 4px 20px ${colors.accent}44` : "none",
            }}
          >
            Enroll Now →
          </button>
        </div>
      </div>
    </>
  );
}