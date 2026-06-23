import { NextRequest, NextResponse } from "next/server"
import { verifyToken } from "./auth"

export type Handler = (req: NextRequest, ctx: { userId: string }, nextCtx?: any) => Promise<NextResponse>

export function withAuth(handler: Handler) {
  return async (req: NextRequest, nextCtx: any) => {
    const authHeader = req.headers.get("authorization")
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }
    
    try {
      const token = authHeader.slice(7)
      const { userId } = await verifyToken(token)
      return handler(req, { userId }, nextCtx)
    } catch {
      return NextResponse.json({ success: false, error: "Invalid token" }, { status: 401 })
    }
  }
}
