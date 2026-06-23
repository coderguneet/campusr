import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { ok, err } from "@/lib/response"

export async function GET(req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const college = await prisma.college.findUnique({
      where: { slug: params.slug },
      select: { placements: { orderBy: { year: 'desc' } } }
    })

    if (!college) return err("College not found", 404)

    return ok(college.placements)
  } catch (error) {
    return err("Internal server error", 500)
  }
}
