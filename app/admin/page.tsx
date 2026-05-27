import Link from "next/link"
import { LockKeyholeIcon, ShieldCheckIcon } from "lucide-react"

import { AdminLoginForm } from "@/components/admin-login-form"
import { PredictionAdminForm } from "@/components/prediction-admin-form"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { clearAdminSessionAction } from "@/app/actions"
import { hasAdminSession, isAdminConfigured } from "@/lib/admin-auth"
import { formatPredictionDate } from "@/lib/constants"
import { listPredictions, type Prediction } from "@/lib/predictions"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export default async function AdminPage() {
  const configured = isAdminConfigured()
  const authenticated = configured ? await hasAdminSession() : false
  const predictions: Prediction[] = authenticated ? listPredictions() : []

  return (
    <div className="min-h-screen">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:py-10">
        <Card className="border border-border/70 bg-card/90">
          <CardHeader className="gap-3">
            <Badge variant="secondary" className="w-fit">
              Panel privado
            </Badge>
            <CardTitle className="text-3xl">Admin del prode</CardTitle>
            <CardDescription className="text-base leading-relaxed">
              Desde aca podes corregir nombres, fechas, avatares y borrar
              apuestas. La portada toma el cambio cuando guardas.
            </CardDescription>
          </CardHeader>
          <CardFooter className="justify-between gap-3">
            <span className="text-sm text-muted-foreground">
              Acceso pensado para una sola persona de confianza.
            </span>
            <Link
              href="/"
              className={buttonVariants({ variant: "outline" })}
            >
              Volver al home
            </Link>
          </CardFooter>
        </Card>

        {!configured ? (
          <Card className="border border-border/70 bg-card/90">
            <CardHeader>
              <CardTitle className="text-2xl">Falta la contrasena</CardTitle>
              <CardDescription>
                El panel no se puede abrir hasta que exista una clave de admin.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Alert variant="destructive">
                <LockKeyholeIcon />
                <AlertTitle>Configura el entorno</AlertTitle>
                <AlertDescription>
                  Define `JULIO_ADMIN_PASSWORD` y opcionalmente
                  `JULIO_ADMIN_SESSION_SECRET`. Te deje un ejemplo en
                  `.env.example`.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        ) : !authenticated ? (
          <Card className="mx-auto w-full max-w-xl border border-border/70 bg-card/90 shadow-xl shadow-black/[0.03]">
            <CardHeader>
              <CardTitle className="text-2xl">Ingresar al panel</CardTitle>
              <CardDescription>
                Usa la contrasena local del admin para editar las apuestas.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <AdminLoginForm />
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[0.75fr_1.25fr]">
            <Card className="border border-border/70 bg-card/90">
              <CardHeader>
                <CardTitle className="text-2xl">Estado del panel</CardTitle>
                <CardDescription>
                  Resumen rapido del prode y del acceso actual.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                <div className="rounded-xl border border-border/70 bg-background/90 px-4 py-3">
                  <p className="text-sm text-muted-foreground">Apuestas</p>
                  <p className="text-3xl font-semibold text-foreground">
                    {predictions.length}
                  </p>
                </div>
                <Alert>
                  <ShieldCheckIcon />
                  <AlertTitle>Sesion valida</AlertTitle>
                  <AlertDescription>
                    Cualquier cambio que guardes aca revalida la portada.
                  </AlertDescription>
                </Alert>
                <form action={clearAdminSessionAction}>
                  <Button type="submit" variant="outline" className="w-full">
                    Cerrar sesion
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="border border-border/70 bg-card/90">
              <CardHeader>
                <CardTitle className="text-2xl">Editar apuestas</CardTitle>
                <CardDescription>
                  Podes corregir la fecha, el nombre, el avatar o eliminar una
                  apuesta completa.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {predictions.length ? (
                  <div className="flex flex-col gap-4">
                    {predictions.map((prediction) => (
                      <div
                        key={prediction.id}
                        className="rounded-xl border border-border/70 bg-background/90 p-4"
                      >
                        <div className="flex flex-wrap items-center gap-3">
                          <Avatar size="lg" title={prediction.name}>
                            {prediction.avatarSrc ? (
                              <AvatarImage
                                src={prediction.avatarSrc}
                                alt={prediction.name}
                              />
                            ) : null}
                            <AvatarFallback>{prediction.initial}</AvatarFallback>
                          </Avatar>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium">
                              {prediction.name}
                            </p>
                            <p className="truncate text-sm text-muted-foreground">
                              {prediction.email}
                            </p>
                          </div>
                          <Badge variant="secondary">
                            {formatPredictionDate(prediction.predictionDate)}
                          </Badge>
                        </div>
                        <div className="mt-4">
                          <PredictionAdminForm
                            betId={prediction.id}
                            currentName={prediction.name}
                            currentEmail={prediction.email}
                            currentPredictionDate={prediction.predictionDate}
                            currentSrc={prediction.avatarSrc}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Empty className="border border-dashed border-border/70 bg-background/70">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <ShieldCheckIcon />
                      </EmptyMedia>
                      <EmptyTitle>No hay apuestas todavia</EmptyTitle>
                      <EmptyDescription>
                        Cuando alguien cargue el formulario publico, aparecera
                        aca para que la puedas corregir o asignarle un avatar.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  )
}
