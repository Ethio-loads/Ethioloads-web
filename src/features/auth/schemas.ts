import { z } from "zod";

// Ethiopian mobile numbers: 09XXXXXXXX, 07XXXXXXXX or +2519/+2517XXXXXXXX
const phone = z
  .string()
  .trim()
  .regex(/^(\+251|0)[79]\d{8}$/, "Enter a valid phone number, e.g. 0911223344");

export const loginSchema = z.object({
  phone,
  password: z.string().min(1, "Password is required"),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters"),
    phone,
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
