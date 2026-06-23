import { z } from "zod"

export const RegisterSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().optional()
})

export const LoginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string()
})

export const ReviewSchema = z.object({
  rating: z.number().min(1).max(5),
  title: z.string().min(1, "Title is required"),
  body: z.string().min(1, "Review body is required"),
  pros: z.string().optional(),
  cons: z.string().optional()
})

export const CompareSchema = z.object({
  collegeIds: z.array(z.string()).min(2, "Select at least 2 colleges to compare").max(3, "You can compare up to 3 colleges")
})

export const SavedCollegeSchema = z.object({
  collegeId: z.string()
})

export const SavedComparisonSchema = z.object({
  collegeIds: z.array(z.string()).min(2).max(3),
  label: z.string().optional()
})
