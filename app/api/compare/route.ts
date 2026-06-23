import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { ok, err } from "@/lib/response"
import { CompareSchema } from "@/lib/validators"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const parsed = CompareSchema.safeParse(body)
    if (!parsed.success) return err(parsed.error.issues[0].message, 400)

    const { collegeIds } = parsed.data

    const colleges = await prisma.college.findMany({
      where: { id: { in: collegeIds } },
      include: {
        courses: true,
        placements: { orderBy: { year: 'desc' }, take: 1 }
      }
    })

    const foundIds = colleges.map(c => c.id)
    const missing = collegeIds.filter(id => !foundIds.includes(id))

    if (missing.length > 0) {
      return err(`Colleges not found: ${missing.join(', ')}`, 404)
    }

    // Preserve the requested order
    const sortedColleges = collegeIds.map(id => colleges.find(c => c.id === id)!)
    
    return ok(sortedColleges)
  } catch (error) {
    return err("Internal server error", 500)
  }
}
