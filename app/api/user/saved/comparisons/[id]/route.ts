import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { withAuth } from "@/lib/withAuth"
import { ok, err } from "@/lib/response"

export const DELETE = withAuth(async (req: NextRequest, { userId }: { userId: string }, { params }: { params: { id: string } }) => {
  try {
    const id = params?.id
    if (!id) return err("Missing comparison id", 400)

    const comparison = await prisma.savedComparison.findUnique({ where: { id } })
    if (!comparison) return err("Not found", 404)
    if (comparison.userId !== userId) return err("Unauthorized", 403)

    await prisma.savedComparison.delete({
      where: { id }
    })

    return ok({ success: true })
  } catch (error) {
    return err("Internal server error", 500)
  }
})
