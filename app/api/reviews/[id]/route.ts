import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { withAuth } from "@/lib/withAuth"
import { ok, err } from "@/lib/response"

export const DELETE = withAuth(async (req: NextRequest, { userId }: { userId: string }, { params }: { params: { id: string } }) => {
  try {
    const reviewId = params?.id
    if (!reviewId) return err("Missing review id", 400)

    const review = await prisma.review.findUnique({ where: { id: reviewId } })
    if (!review) return err("Review not found", 404)
    if (review.userId !== userId) return err("Unauthorized", 403)

    await prisma.$transaction(async (tx) => {
      await tx.review.delete({ where: { id: reviewId } })

      const remainingReviews = await tx.review.findMany({
        where: { collegeId: review.collegeId },
        select: { rating: true }
      })

      const newReviewCount = remainingReviews.length
      const newAvgRating = newReviewCount > 0 
        ? remainingReviews.reduce((sum, r) => sum + r.rating, 0) / newReviewCount
        : 0

      await tx.college.update({
        where: { id: review.collegeId },
        data: {
          rating: newAvgRating,
          reviewCount: newReviewCount
        }
      })
    })

    return ok({ success: true })
  } catch (error) {
    return err("Internal server error", 500)
  }
})
