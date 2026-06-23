import { NextResponse } from "next/server"

export function ok<T>(data: T, meta?: object) {
  return NextResponse.json({ success: true, data, ...(meta ? { meta } : {}) })
}

export function err(message: string, status = 400) {
  return NextResponse.json({ success: false, error: message }, { status })
}
