import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { ok, err } from "@/lib/response"
import { withAuth } from "@/lib/withAuth"
import { ReviewSchema } from "@/lib/validators"

export async function GET(req: NextRequest, { params }: { params: { slug: string } }) {
  try {
    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "10")
    if (page < 1 || limit < 1) return err("Invalid pagination", 400)
    
    const skip = (page - 1) * limit

    const college = await prisma.college.findUnique({ where: { slug: params.slug } })
    if (!college) return err("College not found", 404)

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where: { collegeId: college.id },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: { user: { select: { id: true, name: true } } }
      }),
      prisma.review.count({ where: { collegeId: college.id } })
    ])

    return ok(reviews, {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    })
  } catch (error) {
    return err("Internal server error", 500)
  }
}

export const POST = withAuth(async (req: NextRequest, { userId }: { userId: string }, { params }: { params: { slug: string } }) => {
  try {
    const body = await req.json()
    const parsed = ReviewSchema.safeParse(body)
    if (!parsed.success) return err(parsed.error.issues[0].message, 400)

    const college = await prisma.college.findUnique({ where: { slug: params?.slug } })
    if (!college) return err("College not found", 404)

    const existingReview = await prisma.review.findFirst({
      where: { userId, collegeId: college.id }
    })
    if (existingReview) return err("You have already reviewed this college", 409)

    const { rating, title, body: reviewBody, pros, cons } = parsed.data

    const review = await prisma.$transaction(async (tx) => {
      const newReview = await tx.review.create({
        data: {
          collegeId: college.id,
          userId,
          rating,
          title,
          body: reviewBody,
          pros,
          cons
        }
      })

      const allReviews = await tx.review.findMany({
        where: { collegeId: college.id },
        select: { rating: true }
      })

      const newReviewCount = allReviews.length
      const newAvgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / newReviewCount

      await tx.college.update({
        where: { id: college.id },
        data: {
          rating: newAvgRating,
          reviewCount: newReviewCount
        }
      })

      return newReview
    })

    return ok(review)
  } catch (error) {
    return err("Internal server error", 500)
  }
})

