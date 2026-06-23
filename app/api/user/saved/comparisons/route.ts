import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { withAuth } from "@/lib/withAuth"
import { ok, err } from "@/lib/response"
import { SavedComparisonSchema } from "@/lib/validators"

export const GET = withAuth(async (req: NextRequest, { userId }: { userId: string }) => {
  try {
    const savedCompares = await prisma.savedComparison.findMany({
      where: { userId },
      include: {
        slots: {
          orderBy: { position: 'asc' },
          include: { college: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    })
    return ok(savedCompares)
  } catch (error) {
    return err("Internal server error", 500)
  }
})

export const POST = withAuth(async (req: NextRequest, { userId }: { userId: string }) => {
  try {
    const body = await req.json()
    const parsed = SavedComparisonSchema.safeParse(body)
    if (!parsed.success) return err(parsed.error.issues[0].message, 400)

    const { collegeIds, label } = parsed.data

    const colleges = await prisma.college.findMany({
      where: { id: { in: collegeIds } },
      select: { id: true }
    })
    
    if (colleges.length !== collegeIds.length) {
      return err("One or more colleges not found", 404)
    }

    const savedCompare = await prisma.savedComparison.create({
      data: {
        userId,
        label,
        slots: {
          create: collegeIds.map((id, idx) => ({
            collegeId: id,
            position: idx
          }))
        }
      },
      include: { slots: true }
    })

    return ok(savedCompare)
  } catch (error) {
    return err("Internal server error", 500)
  }
})
