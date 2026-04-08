export default function CourseCard({
  title,
  category,
}: {
  title: string;
  category: string;
}) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-all">
      <div className="h-40 bg-slate-100 rounded-lg mb-4 flex items-center justify-center">
        <span className="text-slate-400 font-mono">{category}</span>
      </div>
      <h3 className="font-bold text-lg text-slate-800 capitalize">
        {title.replace(/-/g, " ")}
      </h3>
      <p className="text-sm text-slate-500 mt-2">
        Professional Skill Certification
      </p>
      <button className="w-full mt-4 bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition-colors">
        Enroll Now
      </button>
    </div>
  );
}