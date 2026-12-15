import { useEffect, useState } from "react";

export default function Alert({ alert, setAlert }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let timer = null;

    if (alert.type) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    if (alert.message) {
      setVisible(true);
      timer = setTimeout(() => {
        setVisible(false);
        setTimeout(() => setAlert({}), 300); // wait for fade-out
      }, 3000);
    }

    return () => clearTimeout(timer);
  }, [alert.message]);

  if (!alert.message) return null;

  const baseClass =
    "fixed top-6 right-6 z-[9999] max-w-md w-full capitalize flex items-center justify-between px-6 py-4 rounded-2xl font-bold shadow-2xl transition-all duration-500 ease-out border-2";
  const successClass =
    "text-emerald-700 bg-white border-emerald-100 shadow-emerald-100/50";
  const errorClass =
    "text-rose-700 bg-white border-rose-100 shadow-rose-100/50";

  return (
    <div
      className={`${baseClass} ${
        alert.type === "success" ? successClass : errorClass
      } 
        ${visible ? "translate-x-0 opacity-100 scale-100" : "translate-x-10 opacity-0 scale-95"}`}
      role="alert"
    >
      <div className="flex items-center gap-3">
        {alert.type === "success" ? (
          <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center">
            <svg
              className="w-5 h-5 text-emerald-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={3}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
        ) : (
          <div className="w-8 h-8 rounded-full bg-rose-50 flex items-center justify-center">
            <svg
              className="w-5 h-5 text-rose-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={3}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </div>
        )}
        <span className="text-sm tracking-tight">{alert.message}</span>
      </div>
      <button
        onClick={() => {
          setVisible(false);
          setTimeout(() => setAlert({}), 300);
        }}
        className="ml-4 p-1 rounded-lg hover:bg-slate-50 transition-colors"
      >
        <svg
          className="w-4 h-4 text-slate-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.5}
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </button>
    </div>
  );
}
