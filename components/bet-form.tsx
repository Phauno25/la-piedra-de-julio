"use client"

import { useActionState } from "react"
import { LoaderCircleIcon, TriangleAlertIcon } from "lucide-react"

import { submitBetAction } from "@/app/actions"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { initialActionState, type ActionState } from "@/lib/action-state"
import { formatPredictionDate } from "@/lib/constants"

type BetFormProps = {
  hasOpenDates: boolean
  maxDate: string
  minDate: string
}

function getFieldErrors(state: ActionState, fieldName: string) {
  return state.fieldErrors?.[fieldName]?.map((message) => ({ message }))
}

export function BetForm({ hasOpenDates, maxDate, minDate }: BetFormProps) {
  const [state, formAction, pending] = useActionState(
    submitBetAction,
    initialActionState
  )

  return (
    <form action={formAction} className="flex flex-col gap-6">
      {state.status === "error" && state.message ? (
        <Alert variant="destructive">
          <TriangleAlertIcon />
          <AlertTitle>Formulario incompleto</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <FieldSet>
        <FieldLegend>Datos del apostador</FieldLegend>
        <FieldGroup>
          <Field data-invalid={!!state.fieldErrors?.name || undefined}>
            <FieldLabel htmlFor="name">Nombre</FieldLabel>
            <Input
              id="name"
              name="name"
              autoComplete="name"
              aria-invalid={!!state.fieldErrors?.name || undefined}
              placeholder="Ej: Nico"
              required
            />
            <FieldDescription>
              Asi aparecera en el calendario y en el panel admin.
            </FieldDescription>
            <FieldError errors={getFieldErrors(state, "name")} />
          </Field>

          <Field data-invalid={!!state.fieldErrors?.email || undefined}>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              aria-invalid={!!state.fieldErrors?.email || undefined}
              placeholder="nombre@familia.com"
              required
            />
            <FieldDescription>
              Lo usamos para evitar apuestas duplicadas por persona.
            </FieldDescription>
            <FieldError errors={getFieldErrors(state, "email")} />
          </Field>

          <Field data-invalid={!!state.fieldErrors?.predictionDate || undefined}>
            <FieldLabel htmlFor="predictionDate">Fecha elegida</FieldLabel>
            <Input
              id="predictionDate"
              name="predictionDate"
              type="date"
              min={minDate}
              max={maxDate}
              disabled={!hasOpenDates}
              aria-invalid={!!state.fieldErrors?.predictionDate || undefined}
              required
            />
            <FieldDescription>
              {hasOpenDates
                ? `Solo se aceptan fechas futuras entre ${formatPredictionDate(minDate)} y ${formatPredictionDate(maxDate)}.`
                : "Ya no quedan fechas futuras habilitadas para apostar en este rango."}
            </FieldDescription>
            <FieldError errors={getFieldErrors(state, "predictionDate")} />
          </Field>
        </FieldGroup>
      </FieldSet>

      <Button
        type="submit"
        size="lg"
        disabled={pending || !hasOpenDates}
        className="w-full sm:w-fit"
      >
        {pending ? (
          <LoaderCircleIcon data-icon="inline-start" className="animate-spin" />
        ) : null}
        {pending
          ? "Guardando apuesta..."
          : hasOpenDates
            ? "Guardar apuesta"
            : "Sin fechas disponibles"}
      </Button>
    </form>
  )
}
