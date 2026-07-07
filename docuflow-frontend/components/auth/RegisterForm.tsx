"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  User, Mail, Lock, Eye, EyeOff, CheckCircle,
  ArrowRight, ArrowLeft, Building, Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  registerStep1Schema,
  registerStep2Schema,
  type RegisterStep1Values,
  type RegisterStep2Values,
} from "@/lib/schemas";
import { cn } from "@/lib/utils";

interface RegisterFormProps {
  onSwitch: () => void;
}

/* ── Animated field error ── */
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

/* ── Icon input ── */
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
          "bg-slate-50 dark:bg-white/[0.04]",
          "border-slate-200 dark:border-white/[0.08]",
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

/* ── Password strength ── */
function usePasswordStrength(pwd: string) {
  if (!pwd) return { level: 0, label: "", color: "" };
  let s = 0;
  if (pwd.length >= 6) s++;
  if (pwd.length >= 8) s++;
  if (/[A-Z]/.test(pwd)) s++;
  if (/[0-9]/.test(pwd)) s++;
  if (/[^A-Za-z0-9]/.test(pwd)) s++;

  if (s <= 2) return { level: 1, label: "Faible",      color: "bg-red-500"   };
  if (s <= 3) return { level: 2, label: "Moyen",       color: "bg-amber-400" };
  if (s <= 4) return { level: 3, label: "Fort",        color: "bg-emerald-500" };
  return        { level: 4, label: "Très fort",   color: "bg-emerald-500" };
}

/* ── Step progress dots ── */
function StepDots({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-2 mb-6">
      {[1, 2].map((n) => (
        <div
          key={n}
          className={cn(
            "h-1.5 rounded-full transition-all duration-300",
            n === current
              ? "w-6 bg-indigo-500"
              : n < current
              ? "w-3 bg-indigo-300 dark:bg-indigo-700"
              : "w-3 bg-slate-200 dark:bg-white/10",
          )}
        />
      ))}
      <span className="ml-1 text-[11.5px] text-slate-400 dark:text-white/30">
        Étape {current} sur 2
      </span>
    </div>
  );
}

export function RegisterForm({ onSwitch }: RegisterFormProps) {
  const [step, setStep]       = useState(1);
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step1Data, setStep1Data] = useState<RegisterStep1Values | null>(null);

  /* Step 1 form */
  const form1 = useForm<RegisterStep1Values>({
    resolver: zodResolver(registerStep1Schema),
    defaultValues: { fullName: "", email: "", service: "" },
  });

  /* Step 2 form */
  const form2 = useForm<RegisterStep2Values>({
    resolver: zodResolver(registerStep2Schema),
    defaultValues: {
      password: "",
      confirmPassword: "",
      acceptTerms: false,
      receiveNotifications: true,
    },
  });

  const pwd      = form2.watch("password") ?? "";
  const strength = usePasswordStrength(pwd);

  /* ── Step 1 submit ── */
  const onStep1 = (data: RegisterStep1Values) => {
    setStep1Data(data);
    setStep(2);
  };

  /* ── Step 2 submit ── */
  const onStep2 = async (data: RegisterStep2Values) => {
    if (!step1Data) return;
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8080/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: step1Data.fullName,
          email:    step1Data.email,
          service:  step1Data.service,
          password: data.password,
        }),
      });
      const json = await res.json();

      if (res.ok && json.token) {
        localStorage.setItem("token",     json.token);
        localStorage.setItem("userEmail", json.email);
        localStorage.setItem("userRole",  json.role);
        if (json.fullName) localStorage.setItem("userName", json.fullName);
        toast.success("Compte créé avec succès — redirection…");
        setTimeout(() => { window.location.href = "/dashboard"; }, 900);
      } else {
        toast.error(json.message ?? "Erreur lors de l'inscription");
      }
    } catch {
      toast.error("Impossible de joindre le serveur");
    } finally {
      setLoading(false);
    }
  };

  /* ── slide variants ── */
  const variants = {
    enter: (dir: number) => ({ opacity: 0, x: dir > 0 ? 24 : -24 }),
    center: { opacity: 1, x: 0 },
    exit:  (dir: number) => ({ opacity: 0, x: dir > 0 ? -24 : 24 }),
  };
  const dir = step === 2 ? 1 : -1;

  return (
    <div className="space-y-5">

      {/* Header */}
      <div>
        <h2 className="text-[1.35rem] font-semibold tracking-tight text-slate-900 dark:text-white">
          Créer un compte
        </h2>
        <p className="text-[13px] text-slate-500 dark:text-white/40 mt-1">
          {step === 1 ? "Renseignez votre identité professionnelle" : "Sécurisez votre accès"}
        </p>
      </div>

      <StepDots current={step} />

      <AnimatePresence mode="wait" custom={dir}>
        {/* ── STEP 1 ── */}
        {step === 1 && (
          <motion.form
            key="step1"
            custom={dir}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.22, ease: "easeInOut" }}
            onSubmit={form1.handleSubmit(onStep1)}
            className="space-y-4"
            noValidate
          >
            {/* Full name */}
            <div>
              <Label className="text-[11.5px] font-medium uppercase tracking-widest text-slate-500 dark:text-white/35 mb-1.5 block">
                Nom complet
              </Label>
              <IconInput
                icon={User}
                placeholder="Jean Dupont"
                {...form1.register("fullName")}
              />
              <FieldError msg={form1.formState.errors.fullName?.message} />
            </div>

            {/* Email */}
            <div>
              <Label className="text-[11.5px] font-medium uppercase tracking-widest text-slate-500 dark:text-white/35 mb-1.5 block">
                Adresse email
              </Label>
              <IconInput
                icon={Mail}
                type="email"
                placeholder="prenom@ministere.gouv.sn"
                {...form1.register("email")}
              />
              <FieldError msg={form1.formState.errors.email?.message} />
            </div>

            {/* Service */}
            <div>
              <Label className="text-[11.5px] font-medium uppercase tracking-widest text-slate-500 dark:text-white/35 mb-1.5 block">
                Service / Direction
              </Label>
              <IconInput
                icon={Building}
                placeholder="Direction des Affaires Juridiques"
                {...form1.register("service")}
              />
              <FieldError msg={form1.formState.errors.service?.message} />
            </div>

            <Button
              type="submit"
              className="
                w-full h-10 mt-2 gap-2 text-[13.5px] font-medium rounded-lg
                bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400
                text-white shadow-md shadow-indigo-500/25 transition-all
              "
            >
              Continuer <ArrowRight className="h-4 w-4" />
            </Button>
          </motion.form>
        )}

        {/* ── STEP 2 ── */}
        {step === 2 && (
          <motion.form
            key="step2"
            custom={dir}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.22, ease: "easeInOut" }}
            onSubmit={form2.handleSubmit(onStep2)}
            className="space-y-4"
            noValidate
          >
            {/* Password */}
            <div>
              <Label className="text-[11.5px] font-medium uppercase tracking-widest text-slate-500 dark:text-white/35 mb-1.5 block">
                Mot de passe
              </Label>
              <IconInput
                icon={Lock}
                type={showPwd ? "text" : "password"}
                placeholder="8 caractères minimum"
                {...form2.register("password")}
                right={
                  <button
                    type="button"
                    onClick={() => setShowPwd((p) => !p)}
                    className="text-slate-400 dark:text-white/25 hover:text-slate-600 dark:hover:text-white/50 transition-colors"
                    aria-label={showPwd ? "Masquer" : "Afficher"}
                  >
                    {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                }
              />
              {/* Strength bars */}
              {pwd && (
                <div className="mt-2 space-y-1.5">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((n) => (
                      <div key={n} className="flex-1 h-1 rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: n <= strength.level ? "100%" : "0%" }}
                          transition={{ duration: 0.25 }}
                          className={cn("h-full rounded-full", strength.color)}
                        />
                      </div>
                    ))}
                  </div>
                  <p className="text-[11.5px] text-slate-500 dark:text-white/35">
                    Force : <span className="font-medium text-slate-700 dark:text-white/60">{strength.label}</span>
                  </p>
                </div>
              )}
              <FieldError msg={form2.formState.errors.password?.message} />
            </div>

            {/* Confirm password */}
            <div>
              <Label className="text-[11.5px] font-medium uppercase tracking-widest text-slate-500 dark:text-white/35 mb-1.5 block">
                Confirmer le mot de passe
              </Label>
              <IconInput
                icon={Lock}
                type="password"
                placeholder="••••••••"
                {...form2.register("confirmPassword")}
              />
              <FieldError msg={form2.formState.errors.confirmPassword?.message} />
            </div>

            {/* Checkboxes */}
            <div className="space-y-3 pt-1">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <Checkbox
                  checked={form2.watch("acceptTerms")}
                  onCheckedChange={(v) => form2.setValue("acceptTerms", !!v)}
                  className="mt-0.5 border-slate-300 dark:border-white/20 data-[state=checked]:bg-indigo-500 data-[state=checked]:border-indigo-500"
                />
                <span className="text-[13px] text-slate-600 dark:text-white/50 leading-snug select-none">
                  J'accepte les{" "}
                  <a href="#" className="text-indigo-500 dark:text-indigo-400 hover:underline">
                    conditions d'utilisation
                  </a>
                </span>
              </label>
              <FieldError msg={form2.formState.errors.acceptTerms?.message} />

              <label className="flex items-start gap-2.5 cursor-pointer">
                <Checkbox
                  checked={form2.watch("receiveNotifications")}
                  onCheckedChange={(v) => form2.setValue("receiveNotifications", !!v)}
                  className="mt-0.5 border-slate-300 dark:border-white/20 data-[state=checked]:bg-indigo-500 data-[state=checked]:border-indigo-500"
                />
                <span className="text-[13px] text-slate-600 dark:text-white/50 leading-snug select-none">
                  Recevoir les notifications par email
                </span>
              </label>
            </div>

            {/* Actions */}
            <div className="flex gap-2.5 pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep(1)}
                className="
                  flex-1 h-10 text-[13px]
                  border-slate-200 dark:border-white/10
                  hover:bg-slate-50 dark:hover:bg-white/[0.05]
                  text-slate-700 dark:text-white/60
                "
              >
                <ArrowLeft className="h-4 w-4 mr-1.5" /> Retour
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="
                  flex-1 h-10 gap-2 text-[13.5px] font-medium rounded-lg
                  bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-400
                  text-white shadow-md shadow-emerald-500/25 transition-all disabled:opacity-60
                "
              >
                {loading ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Création…</>
                ) : (
                  <>Créer mon compte <CheckCircle className="h-4 w-4" /></>
                )}
              </Button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Switch to login */}
      <p className="text-center text-[13px] text-slate-500 dark:text-white/35 pt-1 border-t border-slate-100 dark:border-white/[0.06]">
        Déjà inscrit ?{" "}
        <button
          type="button"
          onClick={onSwitch}
          className="text-indigo-500 dark:text-indigo-400 font-medium hover:underline"
        >
          Se connecter
        </button>
      </p>
    </div>
  );
}