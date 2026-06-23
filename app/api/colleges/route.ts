import { NextRequest } from "next/server"
import { prisma } from "@/lib/prisma"
import { ok, err } from "@/lib/response"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    
    const q = searchParams.get("q")
    const city = searchParams.get("city")
    const state = searchParams.get("state")
    const type = searchParams.get("type")
    const minRating = searchParams.get("minRating")
    const maxFees = searchParams.get("maxFees")
    const degree = searchParams.get("degree")
    const sortBy = searchParams.get("sortBy") || "rating"
    const order = searchParams.get("order") === "asc" ? "asc" : "desc"
    
    const page = parseInt(searchParams.get("page") || "1")
    const limit = parseInt(searchParams.get("limit") || "20")
    if (page < 1 || limit < 1) return err("Invalid pagination parameters", 400)
    const skip = (page - 1) * limit
    const where: any = {}
    
    if (q) where.name = { contains: q, mode: "insensitive" }
    if (city) where.city = city
    if (state) where.state = state
    if (type) where.type = type
    if (minRating) where.rating = { gte: parseFloat(minRating) }
    
    if (maxFees || degree) {
      where.courses = { some: {} }
      if (maxFees) where.courses.some.totalFees = { lte: parseInt(maxFees) }
      if (degree) where.courses.some.degree = degree
    }

    const [colleges, total] = await Promise.all([
      prisma.college.findMany({
        where,
        orderBy: { [sortBy]: order },
        skip,
        take: limit
      }),
      prisma.college.count({ where })
    ])

    return ok(colleges, {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    })
  } catch (error) {
    return err("Internal server error", 500)
  }
}
