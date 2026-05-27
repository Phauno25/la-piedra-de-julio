import { createHmac, timingSafeEqual } from "node:crypto"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"

const ADMIN_COOKIE_NAME = "julio-admin-session"
const SESSION_LABEL = "julio-admin"
const SESSION_DURATION_SECONDS = 60 * 60 * 12

function getAdminPassword() {
  return process.env.JULIO_ADMIN_PASSWORD?.trim() ?? ""
}

function getAdminSecret() {
  return process.env.JULIO_ADMIN_SESSION_SECRET?.trim() || getAdminPassword()
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left)
  const rightBuffer = Buffer.from(right)

  if (leftBuffer.length !== rightBuffer.length) {
    return false
  }

  return timingSafeEqual(leftBuffer, rightBuffer)
}

function createSessionValue() {
  return createHmac("sha256", getAdminSecret())
    .update(SESSION_LABEL)
    .digest("hex")
}

export function isAdminConfigured() {
  return getAdminPassword().length > 0
}

export function validateAdminPassword(password: string) {
  const expectedPassword = getAdminPassword()
  return expectedPassword.length > 0 && safeEqual(password, expectedPassword)
}

export async function hasAdminSession() {
  if (!isAdminConfigured()) {
    return false
  }

  const cookieStore = await cookies()
  const currentValue = cookieStore.get(ADMIN_COOKIE_NAME)?.value

  if (!currentValue) {
    return false
  }

  return safeEqual(currentValue, createSessionValue())
}

export async function setAdminSession() {
  const cookieStore = await cookies()

  cookieStore.set(ADMIN_COOKIE_NAME, createSessionValue(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  })
}

export async function clearAdminSession() {
  const cookieStore = await cookies()
  cookieStore.delete(ADMIN_COOKIE_NAME)
}

export async function requireAdminSession() {
  const authenticated = await hasAdminSession()

  if (!authenticated) {
    redirect("/admin")
  }
}
