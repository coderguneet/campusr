import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { withAuth } from "@/lib/withAuth"
import { ok, err } from "@/lib/response"
import { SavedCollegeSchema } from "@/lib/validators"

export const GET = withAuth(async (req: NextRequest, { userId }: { userId: string }) => {
  try {
    const saved = await prisma.savedCollege.findMany({
      where: { userId },
      include: { college: true },
      orderBy: { savedAt: 'desc' }
    })
    return ok(saved.map(s => s.college))
  } catch (error) {
    return err("Internal server error", 500)
  }
})

export const POST = withAuth(async (req: NextRequest, { userId }: { userId: string }) => {
  try {
    const body = await req.json()
    const parsed = SavedCollegeSchema.safeParse(body)
    if (!parsed.success) return err(parsed.error.issues[0].message, 400)

    const { collegeId } = parsed.data

    const college = await prisma.college.findUnique({ where: { id: collegeId } })
    if (!college) return err("College not found", 404)

    const saved = await prisma.savedCollege.upsert({
      where: { userId_collegeId: { userId, collegeId } },
      update: {},
      create: { userId, collegeId }
    })

    return ok(saved)
  } catch (error) {
    return err("Internal server error", 500)
  }
})
