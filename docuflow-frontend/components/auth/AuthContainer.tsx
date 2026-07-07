"use client";

import { motion } from "framer-motion";
import {
  FileText,
  BellRing,
  LockKeyhole,
  BarChart3,
  Sun,
  Moon,
  Mail,
  Shield,
} from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";

interface AuthContainerProps {
  children: React.ReactNode;
}

const FEATURES = [
  { icon: FileText,     text: "Suivi des courriers entrants & sortants" },
  { icon: BellRing,    text: "Notifications en temps réel" },
  { icon: LockKeyhole, text: "Accès sécurisé par rôles" },
  { icon: BarChart3,   text: "Rapports et statistiques avancés" },
];

export function AuthContainer({ children }: AuthContainerProps) {
  const { theme, setTheme } = useTheme();

  return (
    <div className="min-h-screen flex relative overflow-hidden bg-slate-50 dark:bg-[#0b0f1a]">

      {/* ── Theme toggle ── */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        className="absolute top-5 right-5 z-50 h-9 w-9 rounded-full
                   bg-white/60 dark:bg-white/5
                   border border-slate-200 dark:border-white/10
                   backdrop-blur-sm
                   hover:bg-white dark:hover:bg-white/10 transition-colors"
      >
        {theme === "dark"
          ? <Sun  className="h-4 w-4 text-amber-400" />
          : <Moon className="h-4 w-4 text-slate-600" />}
      </Button>

      {/* ══════════════════════════════════════
          LEFT PANEL — identity + features
      ══════════════════════════════════════ */}
      <div className="hidden lg:flex w-[46%] min-h-screen relative overflow-hidden shrink-0">

        {/* Deep-navy background */}
        <div className="absolute inset-0 bg-[#0f1729]" />

        {/* Subtle violet orb top-right */}
        <div className="absolute -top-32 -right-32 w-[420px] h-[420px] rounded-full
                        bg-indigo-600/10 blur-[96px] pointer-events-none" />
        {/* Subtle pink orb bottom-left */}
        <div className="absolute -bottom-24 -left-24 w-[320px] h-[320px] rounded-full
                        bg-purple-800/10 blur-[80px] pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 flex flex-col justify-between h-full w-full px-12 py-12"
        >
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500 flex items-center justify-center">
              <Mail className="h-4 w-4 text-white" />
            </div>
            <div>
              <span className="text-white font-semibold text-[15px] tracking-tight">DocuFlow</span>
              <p className="text-white/40 text-[11px] leading-none mt-0.5">Pro</p>
            </div>
          </div>

          {/* Headline + features */}
          <div className="space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <h2 className="text-[2rem] font-semibold text-white leading-[1.28] tracking-tight">
                Gérez vos courriers<br />
                avec précision<br />
                <span className="text-indigo-400">et clarté</span>
              </h2>
              <p className="mt-4 text-white/45 text-sm leading-relaxed max-w-xs">
                Centralisez, tracez et archivez chaque échange électronique
                de votre organisation en temps réel.
              </p>
            </motion.div>

            {/* Feature list */}
            <div className="space-y-3">
              {FEATURES.map((f, i) => (
                <motion.div
                  key={f.text}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.28 + i * 0.08, duration: 0.45, ease: "easeOut" }}
                  className="flex items-center gap-3
                             px-3.5 py-3 rounded-xl
                             bg-white/[0.04] border border-white/[0.07]
                             hover:bg-white/[0.07] transition-colors cursor-default"
                >
                  <div className="w-7 h-7 rounded-lg bg-indigo-500/20
                                  flex items-center justify-center shrink-0">
                    <f.icon className="h-3.5 w-3.5 text-indigo-400" />
                  </div>
                  <span className="text-[13px] text-white/70 font-medium">{f.text}</span>
                </motion.div>
              ))}
            </div>


          </div>

          {/* Footer badge */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="flex items-center gap-2 text-[12px] text-white/30"
          >
            <Shield className="h-3.5 w-3.5 text-indigo-400/60" />
            Connexion chiffrée TLS 1.3 — Spring Security JWT
          </motion.div>
        </motion.div>
      </div>

      {/* ══════════════════════════════════════
          RIGHT PANEL — form card
      ══════════════════════════════════════ */}
      <div className="flex-1 flex items-center justify-center p-6 relative z-10">

        {/* Mobile logo */}
        <div className="lg:hidden absolute top-6 left-6 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center">
            <Mail className="h-4 w-4 text-white" />
          </div>
          <span className="font-semibold text-slate-800 dark:text-white text-sm">DocuFlow</span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-[420px]"
        >
          {/* Card */}
          <div className="
            bg-white dark:bg-[#111827]/80
            border border-slate-200/70 dark:border-white/[0.07]
            backdrop-blur-xl
            rounded-2xl shadow-xl shadow-slate-200/60 dark:shadow-black/40
            p-8
          ">
            {children}
          </div>

          {/* Bottom trust line */}
          <p className="text-center text-[11.5px] text-slate-400 dark:text-white/25 mt-5">
            © 2025 DocuFlow · Plateforme sécurisée de gestion des courriers
          </p>
        </motion.div>
      </div>
    </div>
  );
}