"use client"

import { useActionState } from "react"
import { LoaderCircleIcon, TriangleAlertIcon } from "lucide-react"

import { adminLoginAction } from "@/app/actions"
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

export function AdminLoginForm() {
  const [state, formAction, pending] = useActionState(
    adminLoginAction,
    initialActionState
  )

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {state.status === "error" && state.message ? (
        <Alert variant="destructive">
          <TriangleAlertIcon />
          <AlertTitle>No pude abrir el panel</AlertTitle>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      ) : null}

      <FieldGroup>
        <Field data-invalid={!!state.fieldErrors?.password || undefined}>
          <FieldLabel htmlFor="password">Contrasena</FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            aria-invalid={!!state.fieldErrors?.password || undefined}
            required
          />
          <FieldDescription>
            La clave se valida en el servidor y deja una cookie httpOnly.
          </FieldDescription>
          <FieldError errors={getFieldErrors(state, "password")} />
        </Field>
      </FieldGroup>

      <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-fit">
        {pending ? <LoaderCircleIcon data-icon="inline-start" className="animate-spin" /> : null}
        {pending ? "Validando..." : "Entrar al panel"}
      </Button>
    </form>
  )
}
