import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { withAuth } from "@/lib/withAuth"
import { ok, err } from "@/lib/response"

export const DELETE = withAuth(async (req: NextRequest, { userId }: { userId: string }, { params }: { params: { collegeId: string } }) => {
  try {
    const collegeId = params?.collegeId
    if (!collegeId) return err("Missing collegeId", 400)

    await prisma.savedCollege.deleteMany({
      where: { userId, collegeId }
    })

    return ok({ success: true })
  } catch (error) {
    return err("Internal server error", 500)
  }
})
