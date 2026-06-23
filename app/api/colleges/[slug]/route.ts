import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { ok, err } from "@/lib/response"

export async function GET(req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const college = await prisma.college.findUnique({
      where: { slug: params.slug },
      include: {
        courses: true,
        placements: {
          orderBy: { year: "desc" },
          take: 1
        },
        reviews: {
          orderBy: { createdAt: "desc" },
          take: 3,
          include: {
            user: { select: { id: true, name: true } }
          }
        }
      }
    })

    if (!college) {
      return err("College not found", 404)
    }

    return ok(college)
  } catch (error) {
    return err("Internal server error", 500)
  }
}
