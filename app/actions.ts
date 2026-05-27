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
import {
  deletePrediction,
  savePrediction,
  updatePrediction,
} from "@/lib/predictions"

const nameSchema = z
  .string()
  .trim()
  .min(2, "Escribe un nombre de al menos 2 caracteres.")
  .max(40, "Usa un nombre mas corto.")

const predictionDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, {
  message: "Elige una fecha valida.",
})

const avatarSourceSchema = z
  .string()
  .trim()
  .max(500, "La URL es demasiado larga.")
  .refine(
    (value) => value === "" || /^https?:\/\/\S+$/i.test(value),
    "Usa una URL completa que empiece con http o https."
  )

const betSchema = z.object({
  name: nameSchema,
  email: z
    .string()
    .trim()
    .email("Ingresa un email valido.")
    .max(120, "Usa un email mas corto.")
    .transform((value) => value.toLowerCase()),
  predictionDate: predictionDateSchema,
})

const adminLoginSchema = z.object({
  password: z.string().trim().min(1, "Ingresa la contrasena del panel."),
})

const adminPredictionSchema = z.object({
  betId: z.coerce.number().int().positive(),
  name: nameSchema,
  predictionDate: predictionDateSchema,
  src: avatarSourceSchema,
})

const predictionDeleteSchema = z.object({
  betId: z.coerce.number().int().positive(),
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

export async function updatePredictionAction(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdminSession()

  const parsed = adminPredictionSchema.safeParse({
    betId: formData.get("betId"),
    name: formData.get("name"),
    predictionDate: formData.get("predictionDate"),
    src: formData.get("src"),
  })

  if (!parsed.success) {
    return {
      status: "error",
      message: "No pude guardar los cambios de la apuesta.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  if (!isSupportedPredictionDate(parsed.data.predictionDate)) {
    return {
      status: "error",
      message: "La fecha elegida no entra en el calendario del prode.",
      fieldErrors: {
        predictionDate: ["Usa una fecha entre mayo y junio de 2026."],
      },
    }
  }

  const updated = updatePrediction({
    id: parsed.data.betId,
    name: parsed.data.name,
    predictionDate: parsed.data.predictionDate,
    avatarSrc: parsed.data.src || null,
  })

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
    message: "Apuesta actualizada.",
  }
}

export async function deletePredictionAction(
  _previousState: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireAdminSession()

  const parsed = predictionDeleteSchema.safeParse({
    betId: formData.get("betId"),
  })

  if (!parsed.success) {
    return {
      status: "error",
      message: "No pude eliminar esa apuesta.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  const deleted = deletePrediction(parsed.data.betId)

  if (!deleted) {
    return {
      status: "error",
      message: "La apuesta que intentas eliminar ya no existe.",
    }
  }

  revalidatePath("/")
  revalidatePath("/admin")
  refresh()

  return {
    status: "success",
    message: `Elimine la apuesta de ${deleted.name}.`,
  }
}
