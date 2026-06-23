import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { withAuth } from "@/lib/withAuth"
import { ok, err } from "@/lib/response"

export const GET = withAuth(async (req: NextRequest, { userId }: { userId: string }) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true
      }
    })

    if (!user) {
      return err("User not found", 404)
    }

    return ok(user)
  } catch (error) {
    return err("Internal server error", 500)
  }
})
