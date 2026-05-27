"use client"

import { type FormEvent, useActionState } from "react"
import {
  CircleCheckBigIcon,
  LoaderCircleIcon,
  Trash2Icon,
  TriangleAlertIcon,
} from "lucide-react"

import {
  deletePredictionAction,
  updatePredictionAction,
} from "@/app/actions"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { initialActionState, type ActionState } from "@/lib/action-state"
import {
  BETTING_END,
  BETTING_START,
  formatPredictionDate,
} from "@/lib/constants"

function getFieldErrors(state: ActionState, fieldName: string) {
  return state.fieldErrors?.[fieldName]?.map((message) => ({ message }))
}

type PredictionAdminFormProps = {
  betId: number
  currentName: string
  currentEmail: string
  currentPredictionDate: string
  currentSrc: string | null
}

export function PredictionAdminForm({
  betId,
  currentName,
  currentEmail,
  currentPredictionDate,
  currentSrc,
}: PredictionAdminFormProps) {
  const [updateState, updateFormAction, updatePending] = useActionState(
    updatePredictionAction,
    initialActionState
  )
  const [deleteState, deleteFormAction, deletePending] = useActionState(
    deletePredictionAction,
    initialActionState
  )

  function handleDeleteSubmit(event: FormEvent<HTMLFormElement>) {
    if (
      !window.confirm(
        `Vas a eliminar la apuesta de ${currentName}. Esta accion no se puede deshacer.`
      )
    ) {
      event.preventDefault()
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-lg border border-border/70 bg-muted/35 px-3 py-2 text-sm">
        <p className="font-medium text-foreground">Email registrado</p>
        <p className="break-all text-muted-foreground">{currentEmail}</p>
      </div>

      <form action={updateFormAction} className="flex flex-col gap-4">
        <input type="hidden" name="betId" value={betId} />

        <FieldGroup>
          <Field data-invalid={!!updateState.fieldErrors?.name || undefined}>
            <FieldLabel htmlFor={`name-${betId}`}>Nombre</FieldLabel>
            <Input
              id={`name-${betId}`}
              name="name"
              defaultValue={currentName}
              aria-invalid={!!updateState.fieldErrors?.name || undefined}
              disabled={deletePending}
              required
            />
            <FieldDescription>
              Asi se mostrara en el calendario y en los listados publicos.
            </FieldDescription>
            <FieldError errors={getFieldErrors(updateState, "name")} />
          </Field>

          <Field
            data-invalid={!!updateState.fieldErrors?.predictionDate || undefined}
          >
            <FieldLabel htmlFor={`predictionDate-${betId}`}>
              Fecha elegida
            </FieldLabel>
            <Input
              id={`predictionDate-${betId}`}
              name="predictionDate"
              type="date"
              min={BETTING_START}
              max={BETTING_END}
              defaultValue={currentPredictionDate}
              aria-invalid={
                !!updateState.fieldErrors?.predictionDate || undefined
              }
              disabled={deletePending}
              required
            />
            <FieldDescription>
              Puedes moverla entre {formatPredictionDate(BETTING_START)} y{" "}
              {formatPredictionDate(BETTING_END)}.
            </FieldDescription>
            <FieldError errors={getFieldErrors(updateState, "predictionDate")} />
          </Field>

          <Field data-invalid={!!updateState.fieldErrors?.src || undefined}>
            <FieldLabel htmlFor={`src-${betId}`}>URL del avatar</FieldLabel>
            <Input
              id={`src-${betId}`}
              name="src"
              type="url"
              defaultValue={currentSrc ?? ""}
              aria-invalid={!!updateState.fieldErrors?.src || undefined}
              disabled={deletePending}
              placeholder="https://..."
            />
            <FieldDescription>
              Si lo dejas vacio, el avatar vuelve a la inicial del nombre.
            </FieldDescription>
            <FieldError errors={getFieldErrors(updateState, "src")} />
          </Field>
        </FieldGroup>

        {updateState.message ? (
          <Alert
            variant={updateState.status === "error" ? "destructive" : "default"}
          >
            {updateState.status === "error" ? (
              <TriangleAlertIcon />
            ) : (
              <CircleCheckBigIcon />
            )}
            <AlertTitle>
              {updateState.status === "error"
                ? "No se guardaron los cambios"
                : "Cambios guardados"}
            </AlertTitle>
            <AlertDescription>{updateState.message}</AlertDescription>
          </Alert>
        ) : null}

        <Button
          type="submit"
          variant="outline"
          disabled={updatePending || deletePending}
          className="w-full sm:w-fit"
        >
          {updatePending ? (
            <LoaderCircleIcon data-icon="inline-start" className="animate-spin" />
          ) : null}
          {updatePending ? "Guardando..." : "Guardar cambios"}
        </Button>
      </form>

      <form
        action={deleteFormAction}
        onSubmit={handleDeleteSubmit}
        className="flex flex-col gap-3"
      >
        <input type="hidden" name="betId" value={betId} />

        {deleteState.status === "error" && deleteState.message ? (
          <Alert variant="destructive">
            <TriangleAlertIcon />
            <AlertTitle>No pude eliminar la apuesta</AlertTitle>
            <AlertDescription>{deleteState.message}</AlertDescription>
          </Alert>
        ) : null}

        <Button
          type="submit"
          variant="destructive"
          disabled={updatePending || deletePending}
          className="w-full sm:w-fit"
        >
          {deletePending ? (
            <LoaderCircleIcon data-icon="inline-start" className="animate-spin" />
          ) : (
            <Trash2Icon data-icon="inline-start" />
          )}
          {deletePending ? "Eliminando..." : "Eliminar apuesta"}
        </Button>
      </form>
    </div>
  )
}
