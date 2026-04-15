"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Menu, X, User, Zap, BarChart3, ShieldCheck, BookOpen,
  Brain, Sparkles, Users, Star, Activity, Target, Layers3, Search, UserPlus,
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, BarChart, Bar, Legend, PieChart, Pie, Cell,
} from "recharts";

/* ─── Types ──────────────────────────────────────────────────── */
type Recommendation = {
  course: string;
  predicted_rating: number;
  confidence: number;
  job_role: string;
  category: string;
  model: string;
};
type StudentStats = {
  avg_rating: number;
  courses_completed: number;
  top_category: string;
  peer_match: string;
  is_new?: boolean;
};
type Metrics = {
  rmse: number;
  mae: number;
  precision: number;
  recall: number;
  f1: number;
  graph: { k: number; user_rmse: number; item_rmse: number; combined_rmse: number }[];
  performance: { model: string; precision: number; recall: number; f1: number }[];
  confusion: { tp: number; fp: number; fn: number; tn: number };
};
type Overview = {
  students: number;
  courses: number;
  ratings: number;
  sparsity: number;
  avg_rating: number;
};

const API = "http://127.0.0.1:8000";

/* ─── Design tokens ──────────────────────────────────────────── */
const T = {
  bg:          "#070C18",
  surface:     "#0C1221",
  surfaceAlt:  "#101827",
  border:      "rgba(255,255,255,0.07)",
  borderHover: "rgba(56,139,253,0.4)",
  text:        "#E8EDF8",
  textMuted:   "rgba(148,163,184,0.75)",
  textDim:     "rgba(100,116,139,0.9)",
  blue:        "#388BFD",
  green:       "#34D399",
  purple:      "#A78BFA",
  amber:       "#FBBF24",
  pink:        "#F472B6",
  orange:      "#FB923C",
  radius:      "20px",
  radiusSm:    "12px",
  font:        "'DM Sans', sans-serif",
  fontHead:    "'Syne', sans-serif",
  fontMono:    "'JetBrains Mono', monospace",
};

const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  html, body { height: 100%; }

  body {
    background: ${T.bg};
    color: ${T.text};
    font-family: ${T.font};
    -webkit-font-smoothing: antialiased;
  }

  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: rgba(56,139,253,0.25); border-radius: 3px; }
  ::-webkit-scrollbar-thumb:hover { background: rgba(56,139,253,0.45); }

  .sidebar-user-btn {
    all: unset;
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 11px 14px;
    border-radius: 14px;
    cursor: pointer;
    font-family: ${T.fontMono};
    font-size: 12px;
    font-weight: 500;
    color: ${T.textMuted};
    background: rgba(255,255,255,0.03);
    border: 1px solid transparent;
    transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
    box-sizing: border-box;
  }
  .sidebar-user-btn:hover:not(.active) {
    background: rgba(255,255,255,0.06);
    border-color: rgba(255,255,255,0.08);
    color: ${T.text};
  }
  .sidebar-user-btn.active {
    background: rgba(56,139,253,0.15);
    border-color: rgba(56,139,253,0.4);
    color: ${T.blue};
  }
  .sidebar-user-btn.new-user {
    background: rgba(251,146,60,0.12);
    border-color: rgba(251,146,60,0.3);
    color: ${T.orange};
  }
  .sidebar-user-btn.new-user:hover {
    background: rgba(251,146,60,0.18);
    border-color: rgba(251,146,60,0.5);
  }
  .sidebar-user-btn.new-user.active {
    background: rgba(251,146,60,0.2);
    border-color: rgba(251,146,60,0.6);
    color: ${T.orange};
    box-shadow: 0 0 20px rgba(251,146,60,0.15);
  }

  .tab-btn {
    all: unset;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 18px;
    border-radius: 14px;
    cursor: pointer;
    font-family: ${T.fontHead};
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    border: 1px solid rgba(255,255,255,0.07);
    background: ${T.surfaceAlt};
    color: ${T.textMuted};
    transition: all 0.2s ease;
    box-sizing: border-box;
    white-space: nowrap;
  }
  .tab-btn:hover:not(.active) {
    background: rgba(255,255,255,0.06);
    color: ${T.text};
    border-color: rgba(255,255,255,0.12);
  }
  .tab-btn.active {
    background: rgba(56,139,253,0.2);
    border-color: ${T.blue};
    color: ${T.blue};
    box-shadow: 0 0 20px rgba(56,139,253,0.15);
  }

  .rec-card {
    background: ${T.surfaceAlt};
    border: 1px solid ${T.border};
    border-radius: ${T.radius};
    padding: 24px;
    transition: transform 0.22s cubic-bezier(0.34,1.56,0.64,1), border-color 0.2s ease, box-shadow 0.2s ease;
  }
  .rec-card:hover {
    transform: translateY(-5px);
    border-color: rgba(56,139,253,0.4);
    box-shadow: 0 24px 48px rgba(0,0,0,0.4), 0 0 0 1px rgba(56,139,253,0.1);
  }
  .rec-card:hover .rec-icon {
    background: rgba(56,139,253,0.2);
    border-color: rgba(56,139,253,0.5);
    color: ${T.blue};
  }

  .search-input {
    all: unset;
    width: 100%;
    padding: 12px 14px 12px 40px;
    background: rgba(255,255,255,0.04);
    border: 1px solid ${T.border};
    border-radius: 12px;
    font-family: ${T.fontMono};
    font-size: 12px;
    color: ${T.text};
    transition: all 0.2s ease;
  }
  .search-input:focus {
    background: rgba(255,255,255,0.06);
    border-color: rgba(56,139,253,0.4);
    box-shadow: 0 0 0 3px rgba(56,139,253,0.1);
  }
  .search-input::placeholder {
    color: ${T.textDim};
  }

  .mobile-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.65);
    z-index: 40;
    backdrop-filter: blur(2px);
  }

  @keyframes fadeInUp {
    from { opacity: 0; transform: translateY(12px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes shimmer {
    0%   { background-position: -400px 0; }
    100% { background-position: 400px 0; }
  }
  .fade-up { animation: fadeInUp 0.4s ease both; }

  .skeleton {
    background: linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%);
    background-size: 400px 100%;
    animation: shimmer 1.6s infinite;
    border-radius: ${T.radius};
  }

  @media (max-width: 1024px) {
    .sidebar { transform: translateX(-100%); }
    .sidebar.open { transform: translateX(0); }
  }
  @media (min-width: 1025px) {
    .sidebar { transform: translateX(0) !important; }
    .hamburger { display: none !important; }
  }
`;

/* ─── Main component ─────────────────────────────────────────── */
export default function Page() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [users, setUsers] = useState<number[]>([]);
  const [selectedUser, setSelectedUser] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"user" | "item" | "combined">("combined");
  const [overview, setOverview] = useState<Overview | null>(null);
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [studentStats, setStudentStats] = useState<StudentStats | null>(null);
  const [userRecs, setUserRecs] = useState<Recommendation[]>([]);
  const [itemRecs, setItemRecs] = useState<Recommendation[]>([]);
  const [combinedRecs, setCombinedRecs] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    async function init() {
      const [usersRes, overviewRes, statsRes] = await Promise.all([
        fetch(`${API}/users`).then((r) => r.json()),
        fetch(`${API}/overview`).then((r) => r.json()),
        fetch(`${API}/stats`).then((r) => r.json()),
      ]);
      setUsers(usersRes.users || []);
      setSelectedUser(usersRes.users?.[0] ?? null);
      setOverview(overviewRes);
      setMetrics(statsRes);
    }
    init();
  }, []);

  useEffect(() => {
    if (selectedUser === null) return;
    async function loadStudentData() {
      setLoading(true);
      const [studentRes, userRes, itemRes, combinedRes] = await Promise.all([
        fetch(`${API}/student/${selectedUser}`).then((r) => r.json()),
        fetch(`${API}/recommend/user/${selectedUser}`).then((r) => r.json()),
        fetch(`${API}/recommend/item/${selectedUser}`).then((r) => r.json()),
        fetch(`${API}/recommend/combined/${selectedUser}`).then((r) => r.json()),
      ]);
      setStudentStats(studentRes);
      setUserRecs(userRes.recommendations || []);
      setItemRecs(itemRes.recommendations || []);
      setCombinedRecs(combinedRes.recommendations || []);
      setLoading(false);
    }
    loadStudentData();
  }, [selectedUser]);

  const currentRecs = useMemo(() => {
    if (activeTab === "user") return userRecs;
    if (activeTab === "item") return itemRecs;
    return combinedRecs;
  }, [activeTab, userRecs, itemRecs, combinedRecs]);

  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return users;
    const query = searchQuery.toLowerCase();
    return users.filter((id) => {
      if (id === 0) return "new user".includes(query);
      return id.toString().includes(query);
    });
  }, [users, searchQuery]);

  const confusionData = metrics
    ? [
        { name: "True Positive",  value: metrics.confusion.tp },
        { name: "False Positive", value: metrics.confusion.fp },
        { name: "False Negative", value: metrics.confusion.fn },
        { name: "True Negative",  value: metrics.confusion.tn },
      ]
    : [];

  const PIE_COLORS = [T.blue, T.amber, T.pink, T.green];

  const tooltipStyle = {
    contentStyle: {
      backgroundColor: "#0C1221",
      border: "1px solid rgba(255,255,255,0.1)",
      borderRadius: "14px",
      fontFamily: T.fontMono,
      fontSize: "12px",
      color: T.text,
      boxShadow: "0 16px 40px rgba(0,0,0,0.5)",
    },
    labelStyle: { color: T.textMuted },
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: GLOBAL_CSS }} />

      <div style={{ display: "flex", minHeight: "100vh", background: T.bg, color: T.text }}>

        {/* Mobile overlay */}
        {sidebarOpen && (
          <div className="mobile-overlay" onClick={() => setSidebarOpen(false)} />
        )}

        {/* ── Sidebar ── */}
        <aside
          className={`sidebar ${sidebarOpen ? "open" : ""}`}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            height: "100%",
            width: "280px",
            background: T.surface,
            borderRight: `1px solid ${T.border}`,
            zIndex: 50,
            display: "flex",
            flexDirection: "column",
            transition: "transform 0.3s cubic-bezier(0.4,0,0.2,1)",
            overflowY: "auto",
          }}
        >
          {/* Sidebar header */}
          <div
            style={{
              padding: "24px 20px 20px",
              borderBottom: `1px solid ${T.border}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexShrink: 0,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "12px",
                  background: "rgba(56,139,253,0.2)",
                  border: "1px solid rgba(56,139,253,0.4)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: T.blue,
                  flexShrink: 0,
                }}
              >
                <Zap size={18} />
              </div>
              <div>
                <h1 style={{ fontFamily: T.fontHead, fontSize: "15px", fontWeight: 800, color: T.text, letterSpacing: "-0.02em" }}>
                  RADA REC AI
                </h1>
                <p style={{ fontFamily: T.fontMono, fontSize: "9px", color: T.textDim, letterSpacing: "0.1em", textTransform: "uppercase", marginTop: "2px" }}>
                  Collaborative Filtering Lab
                </p>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              style={{
                all: "unset",
                cursor: "pointer",
                color: T.textDim,
                display: "flex",
                padding: "6px",
                borderRadius: "8px",
                transition: "color 0.15s ease",
              }}
            >
              <X size={18} />
            </button>
          </div>

          {/* Search */}
          <div style={{ padding: "20px 20px 10px", flexShrink: 0 }}>
            <div style={{ position: "relative" }}>
              <Search
                size={16}
                style={{
                  position: "absolute",
                  left: "14px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: T.textDim,
                  pointerEvents: "none",
                }}
              />
              <input
                type="text"
                className="search-input"
                placeholder="Search students..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          {/* Student label */}
          <div style={{ padding: "20px 20px 10px" }}>
            <p style={{ fontFamily: T.fontMono, fontSize: "9px", color: T.textDim, letterSpacing: "0.2em", textTransform: "uppercase", fontWeight: 600 }}>
              {filteredUsers.length} Student{filteredUsers.length !== 1 ? 's' : ''}
            </p>
          </div>

          {/* Student list */}
          <div style={{ flex: 1, overflowY: "auto", padding: "0 20px", display: "flex", flexDirection: "column", gap: "4px" }}>
            {filteredUsers.map((id) => (
              <button
                key={id}
                className={`sidebar-user-btn ${selectedUser === id ? "active" : ""} ${id === 0 ? "new-user" : ""}`}
                onClick={() => { setSelectedUser(id); setSidebarOpen(false); }}
              >
                {id === 0 ? <UserPlus size={14} /> : <User size={14} />}
                {id === 0 ? "New User" : `Student ${id}`}
              </button>
            ))}
          </div>

          {/* Note card */}
          <div
            style={{
              margin: "20px",
              padding: "18px",
              borderRadius: "16px",
              background: "rgba(56,139,253,0.08)",
              border: "1px solid rgba(56,139,253,0.2)",
              flexShrink: 0,
            }}
          >
            <ShieldCheck size={16} style={{ color: T.blue, marginBottom: "8px" }} />
            <p style={{ fontFamily: T.fontHead, fontSize: "12px", fontWeight: 700, color: T.text, marginBottom: "6px" }}>
              System Note
            </p>
            <p style={{ fontFamily: T.font, fontSize: "11px", color: T.textMuted, lineHeight: 1.6 }}>
              Compares User-Based, Item-Based, and Combined CF for personalized educational recommendations.
            </p>
          </div>
        </aside>

        {/* ── Main content ── */}
        <main style={{ flex: 1, minWidth: 0, marginLeft: "280px" }}>

          {/* Topbar */}
          <header
            style={{
              position: "sticky",
              top: 0,
              zIndex: 30,
              background: "rgba(7,12,24,0.85)",
              backdropFilter: "blur(16px)",
              WebkitBackdropFilter: "blur(16px)",
              borderBottom: `1px solid ${T.border}`,
              padding: "16px 32px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "16px",
              flexWrap: "wrap",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <button
                className="hamburger"
                onClick={() => setSidebarOpen(true)}
                style={{
                  all: "unset",
                  cursor: "pointer",
                  color: T.textMuted,
                  display: "flex",
                  padding: "8px",
                  borderRadius: "10px",
                  border: `1px solid ${T.border}`,
                  background: T.surfaceAlt,
                }}
              >
                <Menu size={18} />
              </button>
              <div>
                <p style={{ fontFamily: T.fontMono, fontSize: "9px", color: T.blue, letterSpacing: "0.25em", textTransform: "uppercase", fontWeight: 600, marginBottom: "3px" }}>
                  Academic Practicum Dashboard
                </p>
                <h2 style={{ fontFamily: T.fontHead, fontSize: "22px", fontWeight: 800, color: T.text, letterSpacing: "-0.03em" }}>
                  Collaborative Filtering Recommendation System
                </h2>
              </div>
            </div>

            <div style={{ display: "flex", gap: "12px", flexShrink: 0, flexWrap: "wrap" }}>
              <MiniStat label="RMSE"      value={metrics?.rmse?.toFixed(3) || "0.000"}                 color={T.blue}   />
              <MiniStat label="Precision" value={`${((metrics?.precision || 0) * 100).toFixed(0)}%`}  color={T.green}  />
              <MiniStat label="F1 Score"  value={metrics?.f1?.toFixed(2) || "0.00"}                    color={T.purple} />
            </div>
          </header>

          {/* Content */}
          <div style={{ padding: "32px", display: "flex", flexDirection: "column", gap: "28px" }}>

            {/* Overview stats */}
            <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "16px" }}>
              <DashboardCard icon={<Users size={16} />}    label="Students"   value={overview?.students ?? 0}           accent={T.blue}   />
              <DashboardCard icon={<BookOpen size={16} />} label="Courses"    value={overview?.courses ?? 0}            accent={T.purple} />
              <DashboardCard icon={<Activity size={16} />} label="Ratings"    value={overview?.ratings ?? 0}            accent={T.green}  />
              <DashboardCard icon={<Layers3 size={16} />}  label="Sparsity"   value={`${overview?.sparsity ?? 0}%`}    accent={T.amber}  />
              <DashboardCard icon={<Star size={16} />}     label="Avg Rating" value={overview?.avg_rating ?? 0}         accent={T.pink}   />
            </section>

            {/* Student profile */}
            <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px" }}>
              <ProfileCard 
                title="Selected Student"  
                value={selectedUser === 0 ? "New User" : selectedUser ?? "—"}                     
                subtitle={selectedUser === 0 ? "No history available" : "Learner under evaluation"}          
                icon={selectedUser === 0 ? <UserPlus size={16} /> : <User size={16} />}     
                accent={selectedUser === 0 ? T.orange : T.blue}   
              />
              <ProfileCard title="Avg Rating Given"  value={studentStats?.avg_rating ?? 0}            subtitle="Mean historical rating"            icon={<Star size={16} />}     accent={T.amber}  />
              <ProfileCard title="Courses Rated"     value={studentStats?.courses_completed ?? 0}     subtitle="Observed interactions"             icon={<BookOpen size={16} />} accent={T.green}  />
              <ProfileCard title="Peer Match"        value={studentStats?.peer_match ?? "0%"}         subtitle={`Top: ${studentStats?.top_category ?? "None"}`} icon={<Users size={16} />}    accent={T.purple} />
            </section>

            {/* Charts row */}
            <section style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: "20px" }}>

              {/* RMSE Line chart */}
              <ChartCard title="RMSE Trend Across K-Neighbors" icon={<BarChart3 size={16} />} accentColor={T.blue}>
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={metrics?.graph || []} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="k" stroke={T.textDim} tick={{ fontFamily: T.fontMono, fontSize: 11 }} />
                    <YAxis stroke={T.textDim} tick={{ fontFamily: T.fontMono, fontSize: 11 }} />
                    <Tooltip {...tooltipStyle} />
                    <Legend wrapperStyle={{ fontFamily: T.fontMono, fontSize: "11px", paddingTop: "12px" }} />
                    <Line type="monotone" dataKey="user_rmse"     stroke={T.blue}   strokeWidth={2.5} dot={{ r: 4, fill: T.blue,   strokeWidth: 0 }} name="User-Based"  />
                    <Line type="monotone" dataKey="item_rmse"     stroke={T.purple} strokeWidth={2.5} dot={{ r: 4, fill: T.purple, strokeWidth: 0 }} name="Item-Based"  />
                    <Line type="monotone" dataKey="combined_rmse" stroke={T.green}  strokeWidth={2.5} dot={{ r: 4, fill: T.green,  strokeWidth: 0 }} name="Combined"    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartCard>

              {/* Confusion pie */}
              <ChartCard title="Confusion Matrix" icon={<Target size={16} />} accentColor={T.pink}>
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={confusionData} dataKey="value" nameKey="name" outerRadius={100} innerRadius={50} paddingAngle={3} label={({ name, percent }) => `${name.split(" ")[1]} ${(percent * 100).toFixed(0)}%`} labelLine={false}
                      style={{ fontFamily: T.fontMono, fontSize: "10px" }}
                    >
                      {confusionData.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % 4]} />
                      ))}
                    </Pie>
                    <Tooltip {...tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              </ChartCard>
            </section>

            {/* Performance bar chart */}
            <ChartCard title="Model Performance Comparison" icon={<Brain size={16} />} accentColor={T.purple}>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={metrics?.performance || []} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="model" stroke={T.textDim} tick={{ fontFamily: T.fontMono, fontSize: 11 }} />
                  <YAxis stroke={T.textDim} tick={{ fontFamily: T.fontMono, fontSize: 11 }} />
                  <Tooltip {...tooltipStyle} />
                  <Legend wrapperStyle={{ fontFamily: T.fontMono, fontSize: "11px", paddingTop: "12px" }} />
                  <Bar dataKey="precision" fill={T.blue}   radius={[6, 6, 0, 0]} name="Precision" />
                  <Bar dataKey="recall"    fill={T.purple} radius={[6, 6, 0, 0]} name="Recall"    />
                  <Bar dataKey="f1"        fill={T.green}  radius={[6, 6, 0, 0]} name="F1-Score"  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            {/* Recommendations section */}
            <section>
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "space-between",
                  gap: "20px",
                  marginBottom: "24px",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <p style={{ fontFamily: T.fontMono, fontSize: "9px", color: T.textDim, letterSpacing: "0.25em", textTransform: "uppercase", fontWeight: 600, marginBottom: "6px" }}>
                    Recommendation Output
                  </p>
                  <h3 style={{ fontFamily: T.fontHead, fontSize: "22px", fontWeight: 800, color: T.text, letterSpacing: "-0.03em" }}>
                    {selectedUser === 0 ? "Popular Courses for New Users" : "Personalized Course Suggestions"}
                  </h3>
                </div>
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  <button className={`tab-btn ${activeTab === "user" ? "active" : ""}`}     onClick={() => setActiveTab("user")}>
                    <Users size={14} /> User-Based CF
                  </button>
                  <button className={`tab-btn ${activeTab === "item" ? "active" : ""}`}     onClick={() => setActiveTab("item")}>
                    <BookOpen size={14} /> Item-Based CF
                  </button>
                  <button className={`tab-btn ${activeTab === "combined" ? "active" : ""}`} onClick={() => setActiveTab("combined")}>
                    <Sparkles size={14} /> Combined CF
                  </button>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "20px" }}>
                {loading
                  ? Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className="skeleton" style={{ height: "280px" }} />
                    ))
                  : currentRecs.map((rec, i) => (
                      <RecommendationCard key={i} rec={rec} />
                    ))}
              </div>
            </section>

            {/* Explanation panel */}
            <section
              style={{
                background: "linear-gradient(135deg, rgba(56,139,253,0.06) 0%, rgba(167,139,250,0.04) 100%)",
                border: `1px solid rgba(56,139,253,0.15)`,
                borderRadius: T.radius,
                padding: "32px",
                position: "relative",
                overflow: "hidden",
              }}
            >
              {/* Decorative top line */}
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "1px", background: `linear-gradient(90deg, transparent, ${T.blue}55, ${T.purple}55, transparent)` }} />

              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "24px" }}>
                <ShieldCheck size={18} style={{ color: T.green }} />
                <h3 style={{ fontFamily: T.fontHead, fontSize: "18px", fontWeight: 800, color: T.text, letterSpacing: "-0.02em" }}>
                  Metric Glossary
                </h3>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "32px" }}>
                {[
                  { term: "RMSE",             def: "Lower RMSE means predicted ratings are closer to actual values. A lower value indicates better prediction accuracy." },
                  { term: "Precision",        def: "How many recommended courses were actually relevant. High precision means the recommender avoids irrelevant suggestions." },
                  { term: "Recall",           def: "How many relevant courses the system successfully captured from all possible relevant options." },
                  { term: "F1-Score",         def: "Harmonic mean of precision and recall — one balanced summary score for recommendation quality." },
                  { term: "Predicted Rating", def: "Expected rating a learner would give a course, normalized to a 1–5 scale for consistency." },
                  { term: "Confidence %",     def: "How strongly the CF model supports the recommendation based on user/item similarity patterns." },
                  { term: "User-Based CF",    def: "Recommends courses liked by students with behavior similar to the selected learner." },
                  { term: "Item-Based CF",    def: "Recommends courses similar to those the learner already rated highly." },
                  { term: "New User",         def: "Users without rating history receive popular courses based on overall community preferences." },
                  { term: "Combined CF",      def: "Merges user-based and item-based predictions for more robust recommendations." },
                ].map(({ term, def }) => (
                  <div key={term} style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    <span style={{ fontFamily: T.fontMono, fontSize: "10px", fontWeight: 600, color: T.blue, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                      {term}
                    </span>
                    <p style={{ fontFamily: T.font, fontSize: "13px", color: T.textMuted, lineHeight: 1.65 }}>
                      {def}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </main>
      </div>
    </>
  );
}

/* ─── Sub-components ─────────────────────────────────────────── */

function MiniStat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div
      style={{
        background: T.surfaceAlt,
        border: `1px solid ${T.border}`,
        borderRadius: "14px",
        padding: "10px 16px",
        minWidth: "110px",
      }}
    >
      <p style={{ fontFamily: T.fontMono, fontSize: "9px", fontWeight: 600, color: T.textDim, letterSpacing: "0.18em", textTransform: "uppercase", marginBottom: "4px" }}>
        {label}
      </p>
      <p style={{ fontFamily: T.fontMono, fontSize: "18px", fontWeight: 600, color, letterSpacing: "-0.02em" }}>
        {value}
      </p>
    </div>
  );
}

function DashboardCard({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: string | number; accent: string }) {
  return (
    <div
      style={{
        background: T.surfaceAlt,
        border: `1px solid ${T.border}`,
        borderRadius: "18px",
        padding: "20px",
      }}
    >
      <div
        style={{
          width: "38px",
          height: "38px",
          borderRadius: "11px",
          background: `${accent}18`,
          border: `1px solid ${accent}33`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: accent,
          marginBottom: "14px",
        }}
      >
        {icon}
      </div>
      <p style={{ fontFamily: T.fontMono, fontSize: "9px", fontWeight: 600, color: T.textDim, letterSpacing: "0.18em", textTransform: "uppercase", marginBottom: "6px" }}>
        {label}
      </p>
      <h3 style={{ fontFamily: T.fontMono, fontSize: "26px", fontWeight: 600, color: T.text, letterSpacing: "-0.03em" }}>
        {value}
      </h3>
    </div>
  );
}

function ProfileCard({ title, value, subtitle, icon, accent }: { title: string; value: string | number; subtitle: string; icon: React.ReactNode; accent: string }) {
  return (
    <div
      style={{
        background: T.surfaceAlt,
        border: `1px solid ${T.border}`,
        borderRadius: "18px",
        padding: "22px",
      }}
    >
      <div
        style={{
          width: "40px",
          height: "40px",
          borderRadius: "12px",
          background: `${accent}18`,
          border: `1px solid ${accent}33`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: accent,
          marginBottom: "16px",
        }}
      >
        {icon}
      </div>
      <p style={{ fontFamily: T.fontMono, fontSize: "9px", fontWeight: 600, color: T.textDim, letterSpacing: "0.18em", textTransform: "uppercase", marginBottom: "6px" }}>
        {title}
      </p>
      <h3 style={{ fontFamily: T.fontMono, fontSize: "28px", fontWeight: 600, color: T.text, letterSpacing: "-0.03em", marginBottom: "4px" }}>
        {value}
      </h3>
      <p style={{ fontFamily: T.font, fontSize: "12px", color: T.textMuted }}>
        {subtitle}
      </p>
    </div>
  );
}

function ChartCard({ title, icon, accentColor, children }: { title: string; icon: React.ReactNode; accentColor: string; children: React.ReactNode }) {
  return (
    <div
      style={{
        background: T.surfaceAlt,
        border: `1px solid ${T.border}`,
        borderRadius: T.radius,
        padding: "24px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "2px", background: `linear-gradient(90deg, ${accentColor}88, ${accentColor}22, transparent)` }} />
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
        <span style={{ color: accentColor }}>{icon}</span>
        <h3 style={{ fontFamily: T.fontHead, fontSize: "14px", fontWeight: 700, color: T.text, letterSpacing: "-0.01em" }}>
          {title}
        </h3>
      </div>
      {children}
    </div>
  );
}

function RecommendationCard({ rec }: { rec: Recommendation }) {
  return (
    <div className="rec-card">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "18px" }}>
        <div
          className="rec-icon"
          style={{
            width: "40px",
            height: "40px",
            borderRadius: "12px",
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: T.textDim,
            transition: "all 0.2s ease",
          }}
        >
          <Zap size={16} />
        </div>
        <span
          style={{
            fontFamily: T.fontMono,
            fontSize: "9px",
            fontWeight: 600,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: T.blue,
            background: "rgba(56,139,253,0.1)",
            border: "1px solid rgba(56,139,253,0.2)",
            padding: "4px 9px",
            borderRadius: "6px",
          }}
        >
          {rec.model}
        </span>
      </div>

      <p style={{ fontFamily: T.fontMono, fontSize: "9px", fontWeight: 600, color: T.textDim, letterSpacing: "0.18em", textTransform: "uppercase", marginBottom: "6px" }}>
        Recommended Course
      </p>
      <h3
        style={{
          fontFamily: T.fontHead,
          fontSize: "16px",
          fontWeight: 700,
          color: T.text,
          textTransform: "capitalize",
          lineHeight: 1.3,
          marginBottom: "16px",
          letterSpacing: "-0.01em",
        }}
      >
        {rec.course.replace(/-/g, " ")}
      </h3>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "16px" }}>
        <StatPill label="Rating" value={`${rec.predicted_rating}/5`} />
        <StatPill label="Confidence" value={`${rec.confidence}%`}  />
      </div>

      <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: "14px", display: "flex", flexDirection: "column", gap: "10px" }}>
        <div>
          <p style={{ fontFamily: T.fontMono, fontSize: "9px", fontWeight: 600, color: T.textDim, letterSpacing: "0.18em", textTransform: "uppercase", marginBottom: "3px" }}>
            Category
          </p>
          <p style={{ fontFamily: T.font, fontSize: "12px", color: T.textMuted }}>
            {rec.category}
          </p>
        </div>
        <div>
          <p style={{ fontFamily: T.fontMono, fontSize: "9px", fontWeight: 600, color: T.textDim, letterSpacing: "0.18em", textTransform: "uppercase", marginBottom: "3px" }}>
            Career Path
          </p>
          <p style={{ fontFamily: T.font, fontSize: "12px", fontWeight: 500, color: T.blue }}>
            {rec.job_role}
          </p>
        </div>
      </div>
    </div>
  );
}

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        background: "rgba(255,255,255,0.04)",
        border: `1px solid ${T.border}`,
        borderRadius: "12px",
        padding: "12px 14px",
      }}
    >
      <p style={{ fontFamily: T.fontMono, fontSize: "9px", fontWeight: 600, color: T.textDim, letterSpacing: "0.18em", textTransform: "uppercase", marginBottom: "4px" }}>
        {label}
      </p>
      <p style={{ fontFamily: T.fontMono, fontSize: "17px", fontWeight: 600, color: T.text, letterSpacing: "-0.02em" }}>
        {value}
      </p>
    </div>
  );
}