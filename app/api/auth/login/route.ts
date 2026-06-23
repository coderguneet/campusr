import { NextRequest } from "next/server"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { signToken } from "@/lib/auth"
import { ok, err } from "@/lib/response"
import { LoginSchema } from "@/lib/validators"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = LoginSchema.safeParse(body)
    
    if (!parsed.success) {
      return err(parsed.error.issues[0].message, 400)
    }

    const { email, password } = parsed.data

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      return err("Invalid email or password", 401)
    }

    const passwordValid = await bcrypt.compare(password, user.passwordHash)
    if (!passwordValid) {
      return err("Invalid email or password", 401)
    }

    const token = await signToken({ userId: user.id, email: user.email })
    
    const { passwordHash: _, ...userWithoutPassword } = user

    return ok({ user: userWithoutPassword, token })
  } catch (error) {
    return err("Internal server error", 500)
  }
}
