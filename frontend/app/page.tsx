"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Menu,
  X,
  User,
  Zap,
  BarChart3,
  ShieldCheck,
  BookOpen,
  Brain,
  Sparkles,
  Users,
  Star,
  Activity,
  Target,
  Layers3,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  BarChart,
  Bar,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";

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
};

type Metrics = {
  rmse: number;
  mae: number;
  precision: number;
  recall: number;
  f1: number;
  graph: {
    k: number;
    user_rmse: number;
    item_rmse: number;
    combined_rmse: number;
  }[];
  performance: {
    model: string;
    precision: number;
    recall: number;
    f1: number;
  }[];
  confusion: {
    tp: number;
    fp: number;
    fn: number;
    tn: number;
  };
};

type Overview = {
  students: number;
  courses: number;
  ratings: number;
  sparsity: number;
  avg_rating: number;
};

const API = "http://127.0.0.1:8000";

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
    if (!selectedUser) return;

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

  const confusionData = metrics
    ? [
        { name: "True Positive", value: metrics.confusion.tp },
        { name: "False Positive", value: metrics.confusion.fp },
        { name: "False Negative", value: metrics.confusion.fn },
        { name: "True Negative", value: metrics.confusion.tn },
      ]
    : [];

  return (
    <div className="min-h-screen bg-[#0B0F1A] text-slate-200 flex">
      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed lg:static z-50 top-0 left-0 h-full w-80 bg-[#0F172A] border-r border-slate-800 transform transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-6 h-full flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-2 rounded-xl">
                <Zap size={20} className="text-white" />
              </div>
              <div>
                <h1 className="text-lg font-black text-white tracking-tight">
                  RADA REC AI
                </h1>
                <p className="text-xs text-slate-400">Collaborative Filtering Lab</p>
              </div>
            </div>
            <button
              className="lg:hidden text-slate-400"
              onClick={() => setSidebarOpen(false)}
            >
              <X size={22} />
            </button>
          </div>

          <div className="mb-4">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.25em] mb-3">
              Select Student
            </p>
          </div>

          <div className="overflow-y-auto pr-2 space-y-2 flex-1">
            {users.map((id) => (
              <button
                key={id}
                onClick={() => {
                  setSelectedUser(id);
                  setSidebarOpen(false);
                }}
                className={`w-full rounded-2xl px-4 py-3 text-left transition-all flex items-center gap-3 ${
                  selectedUser === id
                    ? "bg-blue-600 text-white shadow-xl"
                    : "bg-[#111827] text-slate-400 hover:bg-slate-800"
                }`}
              >
                <User size={16} />
                <span className="font-semibold text-sm">Student ID: {id}</span>
              </button>
            ))}
          </div>

          <div className="mt-6 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-5">
            <ShieldCheck className="mb-3 opacity-80" />
            <h3 className="text-white font-bold text-lg mb-1">Professor Note</h3>
            <p className="text-blue-100 text-sm leading-relaxed">
              This system compares User-Based, Item-Based, and Combined Collaborative Filtering for personalized educational recommendation.
            </p>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <main className="flex-1 min-w-0">
        {/* TOPBAR */}
        <header className="sticky top-0 z-30 bg-[#0B0F1A]/80 backdrop-blur border-b border-slate-800 px-4 md:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden bg-[#161D2F] p-2 rounded-xl border border-slate-800"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>
            <div>
              <p className="text-[10px] uppercase tracking-[0.35em] text-blue-400 font-bold mb-1">
                Academic Practicum Dashboard
              </p>
              <h2 className="text-xl md:text-3xl font-black text-white tracking-tight">
                Collaborative Filtering Recommendation System
              </h2>
            </div>
          </div>

          <div className="hidden md:flex gap-4">
            <MiniStat label="RMSE" value={metrics?.rmse?.toString() || "0.000"} color="text-blue-400" />
            <MiniStat label="Precision" value={`${((metrics?.precision || 0) * 100).toFixed(0)}%`} color="text-green-400" />
            <MiniStat label="F1 Score" value={metrics?.f1?.toString() || "0.00"} color="text-purple-400" />
          </div>
        </header>

        <div className="p-4 md:p-8 space-y-8">
          {/* OVERVIEW */}
          <section className="grid grid-cols-2 xl:grid-cols-5 gap-4">
            <DashboardCard icon={<Users size={18} />} label="Students" value={overview?.students ?? 0} />
            <DashboardCard icon={<BookOpen size={18} />} label="Courses" value={overview?.courses ?? 0} />
            <DashboardCard icon={<Activity size={18} />} label="Ratings" value={overview?.ratings ?? 0} />
            <DashboardCard icon={<Layers3 size={18} />} label="Sparsity" value={`${overview?.sparsity ?? 0}%`} />
            <DashboardCard icon={<Star size={18} />} label="Avg Rating" value={overview?.avg_rating ?? 0} />
          </section>

          {/* STUDENT PROFILE */}
          <section className="grid lg:grid-cols-4 gap-4">
            <ProfileCard title="Selected Student" value={selectedUser ?? "-"} subtitle="Current learner under evaluation" icon={<User size={18} />} />
            <ProfileCard title="Avg Rating Given" value={studentStats?.avg_rating ?? 0} subtitle="Average historical course rating" icon={<Star size={18} />} />
            <ProfileCard title="Courses Rated" value={studentStats?.courses_completed ?? 0} subtitle="Observed learner interactions" icon={<BookOpen size={18} />} />
            <ProfileCard title="Peer Match" value={studentStats?.peer_match ?? "0%"} subtitle={`Top Interest Area: ${studentStats?.top_category ?? "None"}`} icon={<Users size={18} />} />
          </section>

          {/* CHARTS */}
          <section className="grid xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2 bg-[#161D2F] border border-slate-800 rounded-[2rem] p-6">
              <div className="flex items-center gap-2 mb-5">
                <BarChart3 className="text-blue-400" size={18} />
                <h3 className="font-bold text-white text-lg">RMSE Trend Across K-Neighbors</h3>
              </div>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={metrics?.graph || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                    <XAxis dataKey="k" stroke="#64748B" />
                    <YAxis stroke="#64748B" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0F172A",
                        border: "1px solid #1E293B",
                        borderRadius: "16px",
                      }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="user_rmse" stroke="#60A5FA" strokeWidth={3} dot={{ r: 4 }} name="User-Based RMSE" />
                    <Line type="monotone" dataKey="item_rmse" stroke="#A78BFA" strokeWidth={3} dot={{ r: 4 }} name="Item-Based RMSE" />
                    <Line type="monotone" dataKey="combined_rmse" stroke="#34D399" strokeWidth={3} dot={{ r: 4 }} name="Combined RMSE" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-[#161D2F] border border-slate-800 rounded-[2rem] p-6">
              <div className="flex items-center gap-2 mb-5">
                <Target className="text-pink-400" size={18} />
                <h3 className="font-bold text-white text-lg">Confusion Matrix Overview</h3>
              </div>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={confusionData} dataKey="value" nameKey="name" outerRadius={100} label>
                      {confusionData.map((_, index) => (
                        <Cell
                          key={index}
                          fill={["#60A5FA", "#F59E0B", "#F87171", "#34D399"][index % 4]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0F172A",
                        border: "1px solid #1E293B",
                        borderRadius: "16px",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          {/* PERFORMANCE COMPARISON */}
          <section className="bg-[#161D2F] border border-slate-800 rounded-[2rem] p-6">
            <div className="flex items-center gap-2 mb-5">
              <Brain className="text-indigo-400" size={18} />
              <h3 className="font-bold text-white text-lg">Model Performance Comparison</h3>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics?.performance || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                  <XAxis dataKey="model" stroke="#64748B" />
                  <YAxis stroke="#64748B" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0F172A",
                      border: "1px solid #1E293B",
                      borderRadius: "16px",
                    }}
                  />
                  <Legend />
                  <Bar dataKey="precision" fill="#60A5FA" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="recall" fill="#A78BFA" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="f1" fill="#34D399" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* RECOMMENDATION TABS */}
          <section className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-500 mb-2">
                  Recommendation Output
                </p>
                <h3 className="text-2xl font-black text-white">
                  Personalized Course Suggestions
                </h3>
              </div>

              <div className="flex flex-wrap gap-3">
                <TabButton active={activeTab === "user"} onClick={() => setActiveTab("user")} icon={<Users size={16} />} label="User-Based CF" />
                <TabButton active={activeTab === "item"} onClick={() => setActiveTab("item")} icon={<BookOpen size={16} />} label="Item-Based CF" />
                <TabButton active={activeTab === "combined"} onClick={() => setActiveTab("combined")} icon={<Sparkles size={16} />} label="Combined CF" />
              </div>
            </div>

            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
              {loading
                ? Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="h-72 rounded-[2rem] bg-slate-800/50 animate-pulse" />
                  ))
                : currentRecs.map((rec, i) => <RecommendationCard key={i} rec={rec} />)}
            </div>
          </section>

          {/* EXPLANATION PANEL */}
          <section className="bg-gradient-to-br from-[#131C33] to-[#0F172A] border border-slate-800 rounded-[2rem] p-6 md:p-8">
            <div className="flex items-center gap-2 mb-5">
              <ShieldCheck className="text-green-400" size={18} />
              <h3 className="font-bold text-white text-xl">How to Explain This to Your Lecturer</h3>
            </div>

            <div className="grid lg:grid-cols-2 gap-6 text-sm leading-7 text-slate-300">
              <div className="space-y-4">
                <p>
                  <span className="text-white font-bold">RMSE:</span> Lower RMSE means the model’s predicted ratings are closer to the actual learner ratings. A lower value indicates better prediction accuracy.
                </p>
                <p>
                  <span className="text-white font-bold">Precision:</span> This shows how many recommended courses were actually relevant. High precision means the recommender is not suggesting random courses.
                </p>
                <p>
                  <span className="text-white font-bold">Recall:</span> This measures how many relevant courses the system successfully captured from all possible relevant options.
                </p>
                <p>
                  <span className="text-white font-bold">F1-Score:</span> This balances precision and recall, giving one summary score for recommendation quality.
                </p>
              </div>

              <div className="space-y-4">
                <p>
                  <span className="text-white font-bold">Predicted Rating:</span> This is the expected rating a learner would likely give a course, normalized to a clean 1–5 scale for consistency.
                </p>
                <p>
                  <span className="text-white font-bold">Confidence %:</span> This shows how strongly the collaborative filtering model supports the recommendation based on similarity patterns.
                </p>
                <p>
                  <span className="text-white font-bold">User-Based CF:</span> Recommends courses liked by students with behavior similar to the selected learner.
                </p>
                <p>
                  <span className="text-white font-bold">Item-Based CF:</span> Recommends courses similar to the courses the learner already rated highly.
                </p>
                <p>
                  <span className="text-white font-bold">Combined CF:</span> Merges User-Based and Item-Based signals to produce a more stable final recommendation list.
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-3 rounded-2xl border transition-all flex items-center gap-2 text-sm font-semibold ${
        active
          ? "bg-blue-600 text-white border-blue-500 shadow-lg"
          : "bg-[#161D2F] text-slate-400 border-slate-800 hover:bg-slate-800"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function MiniStat({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="bg-[#161D2F] border border-slate-800 px-5 py-3 rounded-2xl min-w-[130px]">
      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-1">
        {label}
      </p>
      <p className={`text-xl font-black ${color}`}>{value}</p>
    </div>
  );
}

function DashboardCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}) {
  return (
    <div className="bg-[#161D2F] border border-slate-800 rounded-[1.6rem] p-5">
      <div className="w-11 h-11 rounded-2xl bg-slate-800 flex items-center justify-center text-blue-400 mb-4">
        {icon}
      </div>
      <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500 font-bold mb-2">
        {label}
      </p>
      <h3 className="text-2xl md:text-3xl font-black text-white">{value}</h3>
    </div>
  );
}

function ProfileCard({
  title,
  value,
  subtitle,
  icon,
}: {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="bg-[#161D2F] border border-slate-800 rounded-[1.8rem] p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center text-blue-400">
          {icon}
        </div>
      </div>
      <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500 font-bold mb-2">
        {title}
      </p>
      <h3 className="text-3xl font-black text-white mb-2">{value}</h3>
      <p className="text-sm text-slate-400">{subtitle}</p>
    </div>
  );
}

function RecommendationCard({ rec }: { rec: Recommendation }) {
  return (
    <div className="bg-[#161D2F] border border-slate-800 rounded-[2rem] p-6 hover:border-blue-500 transition-all group">
      <div className="flex items-center justify-between mb-6">
        <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center group-hover:bg-blue-600 transition-all">
          <Zap size={18} className="text-blue-400 group-hover:text-white" />
        </div>
        <span className="text-[10px] uppercase tracking-[0.25em] text-blue-400 font-bold">
          {rec.model}
        </span>
      </div>

      <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500 font-bold mb-2">
        Recommended Course
      </p>
      <h3 className="text-xl font-black text-white capitalize mb-4 leading-tight">
        {rec.course.replace(/-/g, " ")}
      </h3>

      <div className="grid grid-cols-2 gap-3 mb-5">
        <StatPill label="Predicted Rating" value={`${rec.predicted_rating}/5`} />
        <StatPill label="Confidence" value={`${rec.confidence}%`} />
      </div>

      <div className="space-y-3 pt-5 border-t border-slate-800">
        <div>
          <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500 font-bold mb-1">
            Category
          </p>
          <p className="text-sm text-slate-300 font-medium">{rec.category}</p>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500 font-bold mb-1">
            Career Path
          </p>
          <p className="text-sm text-blue-400 font-semibold">{rec.job_role}</p>
        </div>
      </div>
    </div>
  );
}

function StatPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-slate-800/70 rounded-2xl p-4">
      <p className="text-[10px] uppercase tracking-[0.25em] text-slate-500 font-bold mb-1">
        {label}
      </p>
      <p className="text-lg font-black text-white">{value}</p>
    </div>
  );
}