"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Mail, Lock, Eye, EyeOff, LogIn, Loader2, Globe, Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { loginSchema, type LoginFormValues } from "@/lib/schemas";
import { cn } from "@/lib/utils";

interface LoginFormProps {
  onSwitch: () => void;
}

/* ── tiny animated error message ── */
function FieldError({ msg }: { msg?: string }) {
  return (
    <AnimatePresence>
      {msg && (
        <motion.p
          initial={{ opacity: 0, y: -4, height: 0 }}
          animate={{ opacity: 1, y: 0, height: "auto" }}
          exit={{ opacity: 0, y: -4, height: 0 }}
          transition={{ duration: 0.18 }}
          className="text-[11.5px] text-red-500 dark:text-red-400 mt-1"
        >
          {msg}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

/* ── icon input wrapper ── */
function IconInput({
  icon: Icon,
  right,
  className,
  ...props
}: React.ComponentProps<typeof Input> & {
  icon: React.ElementType;
  right?: React.ReactNode;
}) {
  return (
    <div className="relative">
      <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-white/30 pointer-events-none" />
      <Input
        className={cn(
          "pl-10 pr-10 h-10 text-sm",
          "bg-slate-50 dark:bg-white/4",
          "border-slate-200 dark:border-white/8",
          "focus-visible:ring-indigo-500/40 focus-visible:border-indigo-400 dark:focus-visible:border-indigo-500",
          "placeholder:text-slate-400 dark:placeholder:text-white/25",
          className,
        )}
        {...props}
      />
      {right && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2">{right}</div>
      )}
    </div>
  );
}

export function LoginForm({ onSwitch }: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", rememberMe: false },
  });

  const rememberMe = watch("rememberMe");

  const onSubmit = async (data: LoginFormValues) => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8080/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.email, password: data.password }),
      });
      const json = await res.json();

      if (res.ok && json.token) {
        if (data.rememberMe) localStorage.setItem("rememberToken", json.token);
        
        // Stocker toutes les informations utilisateur
        localStorage.setItem("token", json.token);
        localStorage.setItem("userEmail", json.email);
        localStorage.setItem("userRole", json.role);
        localStorage.setItem("userName", json.fullName);
        localStorage.setItem("userService", json.service || "");  // ⭐ AJOUT

        toast.success("Connexion réussie — redirection…");
        setTimeout(() => { window.location.href = "/dashboard"; }, 900);
      } else {
        toast.error("Email ou mot de passe incorrect");
      }
    } catch {
      toast.error("Impossible de joindre le serveur");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">

      {/* Header */}
      <div>
        <h2 className="text-[1.35rem] font-semibold tracking-tight text-slate-900 dark:text-white">
          Bon retour
        </h2>
        <p className="text-[13px] text-slate-500 dark:text-white/40 mt-1">
          Connectez-vous à votre espace DocuFlow
        </p>
      </div>

      {/* SSO buttons */}
      <div className="grid grid-cols-2 gap-2.5">
        {[
          { icon: Globe,    label: "Google" },
          { icon: Building2, label: "SSO entreprise" },
        ].map(({ icon: Icon, label }) => (
          <button
            key={label}
            type="button"
            className="
              flex items-center justify-center gap-2 h-9 px-3 rounded-lg text-[13px] font-medium
              bg-slate-50 dark:bg-white/4
              border border-slate-200 dark:border-white/[0.07]
              text-slate-700 dark:text-white/70
              hover:bg-slate-100 dark:hover:bg-white/8
              transition-colors
            "
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Divider */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-slate-200 dark:bg-white/[0.07]" />
        <span className="text-[11.5px] text-slate-400 dark:text-white/25">ou avec email</span>
        <div className="flex-1 h-px bg-slate-200 dark:bg-white/[0.07]" />
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>

        {/* Email */}
        <div>
          <Label className="text-[11.5px] font-medium uppercase tracking-widest text-slate-500 dark:text-white/35 mb-1.5 block">
            Adresse email
          </Label>
          <IconInput
            icon={Mail}
            type="email"
            placeholder="prenom@dockuflow.com"
            {...register("email")}
          />
          <FieldError msg={errors.email?.message} />
        </div>

        {/* Password */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <Label className="text-[11.5px] font-medium uppercase tracking-widest text-slate-500 dark:text-white/35">
              Mot de passe
            </Label>
            <button
              type="button"
              className="text-[12px] text-indigo-500 dark:text-indigo-400 hover:underline"
            >
              Mot de passe oublié ?
            </button>
          </div>
          <IconInput
            icon={Lock}
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            {...register("password")}
            right={
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="text-slate-400 dark:text-white/25 hover:text-slate-600 dark:hover:text-white/50 transition-colors"
                aria-label={showPassword ? "Masquer" : "Afficher"}
              >
                {showPassword
                  ? <EyeOff className="h-4 w-4" />
                  : <Eye    className="h-4 w-4" />}
              </button>
            }
          />
          <FieldError msg={errors.password?.message} />
        </div>

        {/* Remember me */}
        <label className="flex items-center gap-2.5 cursor-pointer w-fit">
          <Checkbox
            checked={rememberMe}
            onCheckedChange={(v) => setValue("rememberMe", !!v)}
            className="border-slate-300 dark:border-white/20 data-[state=checked]:bg-indigo-500 data-[state=checked]:border-indigo-500"
          />
          <span className="text-[13px] text-slate-600 dark:text-white/50 select-none">
            Se souvenir de moi
          </span>
        </label>

        {/* Submit */}
        <Button
          type="submit"
          disabled={loading}
          className="
            w-full h-10 mt-1 gap-2 text-[13.5px] font-medium rounded-lg
            bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400
            text-white shadow-md shadow-indigo-500/25
            transition-all duration-150 disabled:opacity-60
          "
        >
          {loading ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Connexion…</>
          ) : (
            <>Se connecter <LogIn className="h-4 w-4" /></>
          )}
        </Button>
      </form>

      {/* Switch */}
      <p className="text-center text-[13px] text-slate-500 dark:text-white/35 pt-1 border-t border-slate-100 dark:border-white/6">
        Pas encore de compte ?{" "}
        <button
          type="button"
          onClick={onSwitch}
          className="text-indigo-500 dark:text-indigo-400 font-medium hover:underline"
        >
          Créer un compte
        </button>
      </p>
    </div>
  );
}