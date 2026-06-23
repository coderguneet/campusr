import { NextRequest } from "next/server"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { signToken } from "@/lib/auth"
import { ok, err } from "@/lib/response"
import { RegisterSchema } from "@/lib/validators"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = RegisterSchema.safeParse(body)
    
    if (!parsed.success) {
      return err(parsed.error.issues[0].message, 400)
    }

    const { email, password, name } = parsed.data

    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      return err("An account with this email already exists", 409)
    }

    const passwordHash = await bcrypt.hash(password, 10)
    
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name
      }
    })

    const token = await signToken({ userId: user.id, email: user.email })

    // Omit password hash in response
    const { passwordHash: _, ...userWithoutPassword } = user

    return ok({ user: userWithoutPassword, token })
  } catch (error) {
    return err("Internal server error", 500)
  }
}
