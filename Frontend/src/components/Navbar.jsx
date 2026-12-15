const Navbar = ({ user }) => {
  return (
    <div className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-md border-b border-slate-200/60 px-6 py-4 flex justify-between items-center shadow-sm">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-black text-slate-900 tracking-tight">
          TAC <span className="text-blue-600">ERP</span>
        </h1>
        <div className="hidden md:block h-6 w-[1px] bg-slate-200"></div>
        <p className="hidden md:block text-slate-400 text-xs font-bold uppercase tracking-widest">
          Control Panel
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex flex-col items-end mr-2">
          <span className="text-sm font-bold text-slate-900 leading-none">
            {user.name}
          </span>
          <span className="text-[10px] font-black text-blue-600 uppercase tracking-tighter mt-1 bg-blue-50 px-1.5 py-0.5 rounded">
            {user.role}
          </span>
        </div>
        <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-600 font-bold hover:bg-slate-200 transition-colors cursor-pointer">
          {user.name?.charAt(0) || "U"}
        </div>
      </div>
    </div>
  );
};

export default Navbar;
