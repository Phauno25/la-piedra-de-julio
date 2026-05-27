"use client"

import { useActionState } from "react"
import {
  CircleCheckBigIcon,
  LoaderCircleIcon,
  TriangleAlertIcon,
} from "lucide-react"

import { updateAvatarAction } from "@/app/actions"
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

function getFieldErrors(state: ActionState, fieldName: string) {
  return state.fieldErrors?.[fieldName]?.map((message) => ({ message }))
}

type AvatarSourceFormProps = {
  betId: number
  currentSrc: string | null
}

export function AvatarSourceForm({
  betId,
  currentSrc,
}: AvatarSourceFormProps) {
  const [state, formAction, pending] = useActionState(
    updateAvatarAction,
    initialActionState
  )

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="betId" value={betId} />

      <FieldGroup>
        <Field data-invalid={!!state.fieldErrors?.src || undefined}>
          <FieldLabel htmlFor={`src-${betId}`}>URL del avatar</FieldLabel>
          <Input
            id={`src-${betId}`}
            name="src"
            type="url"
            defaultValue={currentSrc ?? ""}
            aria-invalid={!!state.fieldErrors?.src || undefined}
            placeholder="https://..."
          />
          <FieldDescription>
            Si lo dejas vacio, el avatar vuelve a la inicial del nombre.
          </FieldDescription>
          <FieldError errors={getFieldErrors(state, "src")} />
        </Field>
      </FieldGroup>

      {state.message ? (
        <Alert variant={state.status === "error" ? "destructive" : "default"}>
          {state.status === "error" ? <TriangleAlertIcon /> : <CircleCheckBigIcon />}
          <AlertTitle>
            {state.status === "error" ? "No se guardo el cambio" : "Cambio guardado"}
          </AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <Button type="submit" variant="outline" disabled={pending} className="w-full sm:w-fit">
        {pending ? <LoaderCircleIcon data-icon="inline-start" className="animate-spin" /> : null}
        {pending ? "Guardando..." : "Guardar avatar"}
      </Button>
    </form>
  )
}
