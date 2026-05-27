import Link from "next/link";
import {
  CalendarDaysIcon,
  GemIcon,
  HeartPulseIcon,
  PartyPopperIcon,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  BETTING_MONTHS_LABEL,
  CALENDAR_MONTHS,
  type CalendarMonth,
  WEEKDAY_LABELS,
  formatPredictionDate,
  getMonthFirstWeekdayOffset,
} from "@/lib/constants";
import { listPredictions, type Prediction } from "@/lib/predictions";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type HomePageProps = {
  searchParams: Promise<{
    apuesta?: string;
  }>;
};

function groupPredictionsByDay(predictions: Prediction[]) {
  const grouped = new Map<string, Prediction[]>();

  for (const prediction of predictions) {
    const current = grouped.get(prediction.predictionDate) ?? [];
    current.push(prediction);
    grouped.set(prediction.predictionDate, current);
  }

  return grouped;
}

function MonthCalendar({
  month,
  predictionsByDay,
}: {
  month: CalendarMonth;
  predictionsByDay: Map<string, Prediction[]>;
}) {
  const displayOnlyLastWeek = month.key === "2026-05";
  const visibleDays = displayOnlyLastWeek ? month.days.slice(-7) : month.days;
  const leadingSlots = displayOnlyLastWeek
    ? 0
    : getMonthFirstWeekdayOffset(month.year, month.monthIndex);

  return (
    <div className="flex min-w-190 flex-col gap-2">
      <Badge variant="outline" className="w-fit">
        {month.label}
      </Badge>
      <div className="grid grid-cols-7 gap-2">
        {WEEKDAY_LABELS.map((day) => (
          <div
            key={`${month.key}-${day}`}
            className="rounded-xl bg-muted px-3 py-2 text-center text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground"
          >
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-2">
        {Array.from({ length: leadingSlots }).map((_, index) => (
          <div
            key={`${month.key}-blank-${index}`}
            aria-hidden
            className="rounded-xl border border-dashed border-border/60 bg-background/25"
          />
        ))}
        {visibleDays.map((day) => {
          const entries = predictionsByDay.get(day.iso) ?? [];

          return (
            <Card
              key={day.iso}
              size="sm"
              className="min-h-32 gap-3 border border-border/70 bg-background/90 py-3"
            >
              <CardHeader className="gap-2 px-3">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-sm">{day.day}</CardTitle>
                  {entries.length ? (
                    <Badge variant="secondary">{entries.length} voto(s)</Badge>
                  ) : null}
                </div>
              </CardHeader>
              <CardContent className="px-3">
                {entries.length ? (
                  <div className="flex flex-wrap gap-2">
                    {entries.map((prediction) => (
                      <div
                        className="flex items-center flex-row gap-2"
                        key={prediction.id}
                      >
                        <Avatar
                          size="sm"
                          title={`${prediction.name} - ${formatPredictionDate(prediction.predictionDate)}`}
                        >
                          {prediction.avatarSrc ? (
                            <AvatarImage
                              src={prediction.avatarSrc}
                              alt={prediction.name}
                            />
                          ) : null}
                          <AvatarFallback>{prediction.initial}</AvatarFallback>
                        </Avatar>
                        <span> {prediction.name}</span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export default async function Home({ searchParams }: HomePageProps) {
  const predictions = listPredictions();
  const query = await searchParams;
  const predictionsByDay = groupPredictionsByDay(predictions);
  const latestPredictions = [...predictions].slice(0, 8);

  return (
    <div className="min-h-screen">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:gap-8 lg:py-10">
        <section>
          <Card className="border border-border/70 bg-card/90 shadow-2xl shadow-amber-950/5 backdrop-blur">
            <CardHeader className="gap-4">
              <Badge variant="secondary" className="w-fit">
                Prode familiar oficial
              </Badge>
              <div className="flex flex-col gap-3">
                <CardTitle className="text-4xl sm:text-5xl">
                  La Piedra de Julio
                </CardTitle>
                <CardDescription className="max-w-2xl text-base leading-relaxed sm:text-lg">
                  Julio ya hizo la parte importante y se recuperó llevando la piedra a su vejiga. Ahora falta
                  el final de temporada: adivinar en que dia entre mayo y junio
                  de 2026 decide despedir la piedra con toda la dignidad
                  posible.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {query.apuesta === "ok" ? (
                <Alert className="border-emerald-500/30 bg-emerald-500/10 text-emerald-950">
                  <PartyPopperIcon />
                  <AlertTitle>Apuesta cargada</AlertTitle>
                  <AlertDescription>
                    Tu pronostico ya figura en el calendario.
                  </AlertDescription>
                </Alert>
              ) : null}
            </CardContent>
          </Card>
        </section>

        <section>
          <Card className="border border-border/70 bg-card/90 shadow-xl shadow-black/[0.03]">
            <CardHeader className="gap-3">
              <Badge variant="outline" className="w-fit">
                {BETTING_MONTHS_LABEL}
              </Badge>
              <CardTitle className="flex items-center gap-2 text-3xl">
                <CalendarDaysIcon />
                Calendario del prode
              </CardTitle>
              <CardDescription className="text-base leading-relaxed">
                Cada avatar vive dentro del dia elegido. Si todavia no cargaste
                una foto, mostramos la inicial del nombre.
              </CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <div className="flex flex-col gap-6">
                {CALENDAR_MONTHS.map((month) => (
                  <MonthCalendar
                    key={month.key}
                    month={month}
                    predictionsByDay={predictionsByDay}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <Card className="border border-border/70 bg-card/90">
            <CardHeader>
              <CardTitle className="text-2xl">Quienes ya apostaron</CardTitle>
              <CardDescription>
                Resumen publico del prode. La fecha se ve, el email queda para
                administracion interna.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {latestPredictions.length ? (
                <div className="flex flex-col gap-3">
                  {latestPredictions.map((prediction) => (
                    <div
                      key={prediction.id}
                      className="flex items-center gap-3 rounded-xl border border-border/70 bg-background/90 px-3 py-3"
                    >
                      <Avatar title={prediction.name}>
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
                        <p className="text-sm text-muted-foreground">
                          {formatPredictionDate(prediction.predictionDate)}
                        </p>
                      </div>
                      <Badge variant="outline">Confirmado</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <Empty className="border border-dashed border-border/70 bg-background/70">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <GemIcon />
                    </EmptyMedia>
                    <EmptyTitle>Nadie se animo todavia</EmptyTitle>
                    <EmptyDescription>
                      El calendario esta virgen. El primer valiente puede abrir
                      la temporada desde el formulario de apuesta.
                    </EmptyDescription>
                  </EmptyHeader>
                  <EmptyContent>
                    <Link
                      href="/apostar"
                      className={buttonVariants({ variant: "outline" })}
                    >
                      Cargar primera apuesta
                    </Link>
                  </EmptyContent>
                </Empty>
              )}
            </CardContent>
          </Card>

          <Card className="border border-border/70 bg-card/90">
            <CardHeader>
              <CardTitle className="text-2xl">Reglas de la casa</CardTitle>
              <CardDescription>
                Pocas reglas, mucho honor y cero VAR.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 text-sm leading-relaxed text-muted-foreground">
              <div className="flex items-start gap-3 rounded-xl border border-border/70 bg-background/90 px-3 py-3">
                <HeartPulseIcon className="mt-0.5" />
                <p>
                  El objetivo es adivinar el dia exacto en que Julio expulsa la
                  piedra. Solo se juega dentro de mayo y junio de 2026.
                </p>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-border/70 bg-background/90 px-3 py-3">
                <PartyPopperIcon className="mt-0.5" />
                <p>El que gana se lleva una vela aromática Belie.</p>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-border/70 bg-background/90 px-3 py-3">
                <GemIcon className="mt-0.5" />
                <p>
                  Si se quiere se puede apostar $1000 tambien como simbólico.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
