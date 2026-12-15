import React from "react";

// Static class map — Tailwind can't see dynamically-built class names like
// `bg-${color}-500`, so every color option needs its classes spelled out
// literally here or the styles silently won't apply in the build.
const colorMap = {
  blue: "bg-blue-500",
  purple: "bg-purple-500",
  green: "bg-emerald-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
  slate: "bg-slate-500",
};

const StatsCard = ({ label, value, icon: Icon, color = "blue" }) => {
  const iconBg = colorMap[color] || colorMap.blue;

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm text-gray-500 mb-1 truncate">{label}</p>
        <p className="text-2xl font-bold text-gray-900 tabular-nums">{value}</p>
      </div>
      <div
        className={`flex-shrink-0 p-3 rounded-xl ${iconBg} shadow-md transition-transform duration-300 hover:scale-110 hover:rotate-3`}
      >
        {Icon && <Icon size={20} className="text-white" />}
      </div>
    </div>
  );
};

export default StatsCard;
