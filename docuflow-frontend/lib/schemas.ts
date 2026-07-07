import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "L'email est requis")
    .email("Format d'email invalide"),
  password: z
    .string()
    .min(1, "Le mot de passe est requis")
    .min(6, "Au moins 6 caractères"),
  rememberMe: z.boolean().optional(),
});

export const registerStep1Schema = z.object({
  fullName: z
    .string()
    .min(1, "Le nom est requis")
    .min(3, "Au moins 3 caractères")
    .regex(/^[a-zA-ZÀ-ÿ\s'-]+$/, "Caractères invalides"),
  email: z
    .string()
    .min(1, "L'email est requis")
    .email("Format d'email invalide"),
  service: z
    .string()
    .min(1, "Le service est requis")
    .min(3, "Au moins 3 caractères"),
});

export const registerStep2Schema = z
  .object({
    password: z
      .string()
      .min(6, "Au moins 6 caractères")
      .regex(/[A-Z]/, "Au moins une majuscule")
      .regex(/[0-9]/, "Au moins un chiffre"),
    confirmPassword: z.string().min(1, "Confirmez le mot de passe"),
    acceptTerms: z
      .boolean()
      .refine((val) => val === true, "Vous devez accepter les conditions"),
    receiveNotifications: z.boolean().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmPassword"],
  });

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterStep1Values = z.infer<typeof registerStep1Schema>;
export type RegisterStep2Values = z.infer<typeof registerStep2Schema>;