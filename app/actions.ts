"use server"

import { refresh, revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"

import {
  clearAdminSession,
  isAdminConfigured,
  requireAdminSession,
  setAdminSession,
  validateAdminPassword,
} from "@/lib/admin-auth"
import { type ActionState } from "@/lib/action-state"
import {
  formatPredictionDate,
  getPredictionDateConstraints,
  isSupportedPredictionDate,
} from "@/lib/constants"
import { savePrediction, updatePredictionAvatar } from "@/lib/predictions"

const betSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Escribe un nombre de al menos 2 caracteres.")
    .max(40, "Usa un nombre mas corto."),
  email: z
    .string()
    .trim()
    .email("Ingresa un email valido.")
    .max(120, "Usa un email mas corto.")
    .transform((value) => value.toLowerCase()),
  predictionDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, {
    message: "Elige una fecha valida.",
  }),
})

const adminLoginSchema = z.object({
  password: z.string().trim().min(1, "Ingresa la contrasena del panel."),
})

const avatarSchema = z.object({
  betId: z.coerce.number().int().positive(),
  src: z
    .string()
    .trim()
    .max(500, "La URL es demasiado larga.")
    .refine(
      (value) => value === "" || /^https?:\/\/\S+$/i.test(value),
      "Usa una URL completa que empiece con http o https."
    ),
})

export async function submitBetAction(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const constraints = getPredictionDateConstraints()
  const parsed = betSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    predictionDate: formData.get("predictionDate"),
  })

  if (!parsed.success) {
    return {
      status: "error",
      message: "Revisa los campos antes de enviar el pronostico.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  if (!constraints.hasOpenDates) {
    return {
      status: "error",
      message: "Ya no quedan fechas futuras habilitadas para este prode.",
      fieldErrors: {
        predictionDate: [
          "El rango de mayo y junio ya no tiene dias futuros disponibles.",
        ],
      },
    }
  }

  if (
    !isSupportedPredictionDate(parsed.data.predictionDate) ||
    parsed.data.predictionDate < constraints.min ||
    parsed.data.predictionDate > constraints.max
  ) {
    return {
      status: "error",
      message: "La fecha elegida ya no esta habilitada para apostar.",
      fieldErrors: {
        predictionDate: [
          `Elige una fecha futura entre ${formatPredictionDate(constraints.min)} y ${formatPredictionDate(constraints.max)}.`,
        ],
      },
    }
  }

  savePrediction(parsed.data)
  revalidatePath("/")
  redirect("/?apuesta=ok")
}

export async function adminLoginAction(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  if (!isAdminConfigured()) {
    return {
      status: "error",
      message:
        "Falta configurar JULIO_ADMIN_PASSWORD en el entorno antes de entrar al panel.",
    }
  }

  const parsed = adminLoginSchema.safeParse({
    password: formData.get("password"),
  })

  if (!parsed.success) {
    return {
      status: "error",
      message: "Necesito una contrasena para abrir el panel.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  if (!validateAdminPassword(parsed.data.password)) {
    return {
      status: "error",
      message: "La contrasena no coincide.",
      fieldErrors: {
        password: ["Prueba con la clave correcta del panel."],
      },
    }
  }

  await setAdminSession()
  revalidatePath("/admin")
  redirect("/admin")
}

export async function clearAdminSessionAction() {
  await clearAdminSession()
  revalidatePath("/admin")
  redirect("/admin")
}

export async function updateAvatarAction(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdminSession()

  const parsed = avatarSchema.safeParse({
    betId: formData.get("betId"),
    src: formData.get("src"),
  })

  if (!parsed.success) {
    return {
      status: "error",
      message: "No pude guardar ese avatar.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  const updated = updatePredictionAvatar(
    parsed.data.betId,
    parsed.data.src || null
  )

  if (!updated) {
    return {
      status: "error",
      message: "La apuesta que intentas editar ya no existe.",
    }
  }

  revalidatePath("/")
  revalidatePath("/admin")
  refresh()

  return {
    status: "success",
    message: parsed.data.src
      ? "Avatar actualizado."
      : "Avatar limpiado. Se vuelve a mostrar la inicial.",
  }
}
