/**
 * components/ui/AuthToggle.jsx
 * ----------------------------
 * Giriş Bilgileri Gerekli mi? toggle butonu ve form alanı.
 */

import React, { useState, useRef, useEffect } from "react";
import { Key } from "lucide-react";
import useLanguage from "../../hooks/useLanguage";

export default function AuthToggle({ authConfig, setAuthConfig, disabled }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  // Dışarıya tıklanınca formu kapat
  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const toggleEnabled = (e) => {
    e.stopPropagation();
    if (disabled) return;
    setAuthConfig((prev) => {
      const nextEnabled = !prev.enabled;
      if (nextEnabled) setOpen(true);
      else setOpen(false);
      return { ...prev, enabled: nextEnabled };
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAuthConfig((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        className={`group relative px-3 py-1.5 rounded-[10px] text-xs font-medium focus:outline-none transition-all flex items-center gap-2 hover:bg-white/10 ${
          authConfig?.enabled ? "bg-amber-500/20 text-amber-300 shadow-lg" : "bg-icon-btn text-slate-400"
        }`}
        onClick={() => {
          if (!disabled) setOpen(!open);
        }}
        disabled={disabled}
        title="Kimlikli Tarama Ayarları"
      >
        <Key className={`transition-colors ${authConfig?.enabled ? "text-amber-400" : ""}`} size={16} />
        
        {/* Toggle Indicator */}
        <div 
          className={`w-8 h-4 rounded-full relative transition-colors duration-300 shadow-inner ${
            authConfig?.enabled ? "bg-amber-500" : "bg-slate-700"
          }`}
          onClick={toggleEnabled}
        >
          <div
            className={`absolute top-0.5 w-3 h-3 rounded-full transition-all duration-300 ease-in-out ${
              authConfig?.enabled
                ? "left-[18px] bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]"
                : "left-0.5 bg-slate-400"
            }`}
          />
        </div>
      </button>

      {/* Popover Form */}
      {open && (
        <div className="absolute top-[calc(100%+8px)] left-1/2 -translate-x-1/2 md:translate-x-0 md:right-0 md:left-auto w-72 glass-panel p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex flex-col gap-3">
            <h4 className="text-sm font-semibold text-slate-200 mb-1 flex items-center gap-2">
              <Key size={14} className="text-amber-400" /> Giriş Bilgileri
            </h4>
            
            <div className="space-y-1">
              <label className="text-xs text-slate-400 font-medium">Login Yolu (Opsiyonel)</label>
              <input
                type="text"
                name="login_path"
                value={authConfig?.login_path || ""}
                onChange={handleChange}
                placeholder="Örn: /login"
                className="w-full bg-bginset border border-slate-700 rounded px-2.5 py-1.5 text-sm text-slate-50 focus:outline-none focus:border-amber-500 transition-colors"
                disabled={disabled}
              />
            </div>
            
            <div className="space-y-1">
              <label className="text-xs text-slate-400 font-medium">Kullanıcı Adı</label>
              <input
                type="text"
                name="username"
                value={authConfig?.username || ""}
                onChange={handleChange}
                placeholder="username / email"
                className="w-full bg-bginset border border-slate-700 rounded px-2.5 py-1.5 text-sm text-slate-50 focus:outline-none focus:border-amber-500 transition-colors"
                disabled={disabled}
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs text-slate-400 font-medium">Şifre</label>
              <input
                type="password"
                name="password"
                value={authConfig?.password || ""}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full bg-bginset border border-slate-700 rounded px-2.5 py-1.5 text-sm text-slate-50 focus:outline-none focus:border-amber-500 transition-colors"
                disabled={disabled}
              />
            </div>
            
            <p className="text-[10px] text-slate-500 mt-2 leading-tight">
              Bu bilgiler yalnızca bu taramayı gerçekleştirmek için kullanılır, sunucuda saklanmaz.
            </p>
            <p className="text-xs text-slate-500 mt-2 leading-tight">
              {t("authToggleHint")}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
