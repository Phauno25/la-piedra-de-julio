import Image from "next/image";
import Link from "next/link";
import {
  ArrowRightLeftIcon,
  CalendarDaysIcon,
  GemIcon,
  HeartPulseIcon,
  MessageSquareWarning,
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
  getTodayInAppTimeZone,
} from "@/lib/constants";
import { listPredictions, type Prediction } from "@/lib/predictions";
import { cn } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type HomePageProps = {
  searchParams: Promise<{
    apuesta?: string;
  }>;
};

const HERO_PHOTOS = [
  {
    alt: "Foto de Julio",
    className:
      "relative ml-auto aspect-square w-52 overflow-hidden rounded-full border-4 border-white/90 bg-white shadow-2xl shadow-black/10 ring-1 ring-black/5 sm:w-60 lg:w-64",
    priority: true,
    sizes: "(min-width: 1024px) 256px, (min-width: 640px) 240px, 208px",
    src: "/Julio3.png",
  },
  {
    alt: "",
    className:
      "absolute -left-1 top-6 aspect-square w-20 overflow-hidden rounded-full border-4 border-white/90 bg-white shadow-lg shadow-black/10 sm:w-24 lg:w-28",
    priority: false,
    sizes: "(min-width: 1024px) 112px, (min-width: 640px) 96px, 80px",
    src: "/Julio2.png",
  },
  {
    alt: "",
    className:
      "absolute -bottom-3 right-3 aspect-square w-24 overflow-hidden rounded-full border-4 border-white/90 bg-white shadow-lg shadow-black/10 sm:w-28 lg:w-32",
    priority: false,
    sizes: "(min-width: 1024px) 128px, (min-width: 640px) 112px, 96px",
    src: "/Julio5.png",
  },
] as const;

const JULIO_GALLERY = [
  {
    className: "h-56 sm:h-64",
    src: "/Julio1.png",
  },
  {
    className: "h-72 sm:h-80",
    src: "/Julio4.png",
  },
  {
    className: "h-64 sm:h-72",
    src: "/Julio6.png",
  },
] as const;

function groupPredictionsByDay(predictions: Prediction[]) {
  const grouped = new Map<string, Prediction[]>();

  for (const prediction of predictions) {
    const current = grouped.get(prediction.predictionDate) ?? [];
    current.push(prediction);
    grouped.set(prediction.predictionDate, current);
  }

  return grouped;
}

type PredictionDayState = "past" | "today" | "future";

function getPredictionDayState(
  dayIso: string,
  todayIso: string,
): PredictionDayState {
  if (dayIso < todayIso) {
    return "past";
  }

  if (dayIso > todayIso) {
    return "future";
  }

  return "today";
}

function getPredictionStatusBadge(predictionDate: string, todayIso: string) {
  const state = getPredictionDayState(predictionDate, todayIso);

  switch (state) {
    case "past":
      return {
        className:
          "border-destructive/20 bg-destructive/10 text-destructive shadow-none",
        label: "Descalificado",
        variant: "destructive" as const,
      };
    case "today":
      return {
        className:
          "border border-amber-300/70 bg-amber-100 text-amber-950 shadow-none",
        label: "Hoy es tu dia",
        variant: "secondary" as const,
      };
    case "future":
      return {
        className:
          "border border-emerald-300/70 bg-emerald-50 text-emerald-900 shadow-none",
        label: "En juego",
        variant: "outline" as const,
      };
  }
}

function MonthCalendar({
  month,
  predictionsByDay,
  todayIso,
}: {
  month: CalendarMonth;
  predictionsByDay: Map<string, Prediction[]>;
  todayIso: string;
}) {
  const displayOnlyLastWeek = month.key === "2026-05";
  const visibleDays = displayOnlyLastWeek ? month.days.slice(-7) : month.days;
  const leadingSlots = displayOnlyLastWeek
    ? 0
    : getMonthFirstWeekdayOffset(month.year, month.monthIndex);

  return (
    <div className="flex min-w-[760px] flex-col gap-2">
      <Badge variant="outline" className="w-fit">
        {month.label}
      </Badge>
      <div className="grid grid-cols-7 gap-2">
        {WEEKDAY_LABELS.map((day) => (
          <div
            key={`${month.key}-${day}`}
            className="rounded-xl bg-secondary px-3 py-2 text-center text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground"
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
          const dayState = getPredictionDayState(day.iso, todayIso);

          return (
            <Card
              key={day.iso}
              size="sm"
              className={cn(
                "min-h-32 gap-3 border py-3 transition-colors",
                dayState === "past" &&
                  "border-border/50 bg-muted/45 text-muted-foreground opacity-65 shadow-none",
                dayState === "today" &&
                  "border-amber-300/70 bg-amber-50/85 shadow-lg shadow-amber-950/5",
                dayState === "future" && "border-border/70 bg-background/90",
              )}
            >
              <CardHeader className="gap-2 px-3">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle
                    className={cn(
                      "text-sm",
                      dayState === "past" && "text-muted-foreground",
                      dayState === "today" && "text-amber-950",
                    )}
                  >
                    {day.day}
                  </CardTitle>
                  <div className="flex items-center gap-1.5">
                    {dayState === "today" ? (
                      <Badge
                        variant="secondary"
                        className="border border-amber-300/70 bg-amber-100 text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-950"
                      >
                        Hoy
                      </Badge>
                    ) : null}
                    {entries.length ? (
                      <Badge
                        variant={dayState === "past" ? "outline" : "secondary"}
                        className={cn(
                          dayState === "past" &&
                            "border-border/60 bg-background/55 text-muted-foreground",
                          dayState === "today" &&
                            "border-amber-300/70 bg-amber-200/75 text-amber-950",
                        )}
                      >
                        {entries.length} voto(s)
                      </Badge>
                    ) : null}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="px-3">
                {entries.length ? (
                  <div className="flex flex-wrap gap-2">
                    {entries.map((prediction) => (
                      <div
                        className="flex items-center gap-2"
                        key={prediction.id}
                      >
                        <Avatar
                          size="sm"
                          className={cn(
                            dayState === "past" && "opacity-60",
                            dayState === "today" &&
                              "ring-1 ring-amber-300/60 ring-offset-1 ring-offset-amber-50",
                          )}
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
                        <span
                          className={cn(
                            "text-sm",
                            dayState === "past" && "text-muted-foreground",
                          )}
                        >
                          {prediction.name}
                        </span>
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
  const todayIso = getTodayInAppTimeZone();
  const predictionsByDay = groupPredictionsByDay(predictions);
  const latestPredictions = [...predictions].slice(0, 8);

  return (
    <div className="min-h-screen">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:gap-8 lg:py-10">
        <section>
          <Card className="border border-border/70 bg-card/90 shadow-2xl shadow-amber-950/5 backdrop-blur">
            <CardHeader className="gap-6 lg:grid lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
              <div className="flex flex-col gap-4">
                <Badge variant="secondary" className="w-fit">
                  Prode familiar oficial
                </Badge>
                <div className="flex flex-col gap-3">
                  <CardTitle className="text-4xl sm:text-5xl">
                    La Piedra de Julio
                  </CardTitle>
                  <CardDescription className="max-w-2xl text-base leading-relaxed sm:text-lg">
                    Julio ya hizo la parte importante y se recupero llevando la
                    piedra a su vejiga. Ahora falta el final de temporada:
                    adivinar en que dia entre mayo y junio de 2026 decide
                    despedir la piedra con toda la dignidad posible.
                  </CardDescription>
                </div>
              </div>

              <div className="relative mx-auto w-full max-w-[320px] pb-6 lg:mx-0 lg:max-w-[360px]">
                {HERO_PHOTOS.map((photo) => (
                  <div key={photo.src} className={photo.className}>
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      aria-hidden={photo.alt ? undefined : true}
                      className="object-cover"
                      priority={photo.priority}
                      sizes={photo.sizes}
                    />
                  </div>
                ))}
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
                Acá podemos ver las apuestas de la familia, veras el icono y
                nombre de cada persona en el día que han pronosticado la
                expulsión de la piedra.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="animate-pulse mb-3 flex items-center gap-2 rounded-full border border-border/70 bg-secondary/55 px-3 py-2 text-xs font-medium text-secondary-foreground sm:hidden">
                <ArrowRightLeftIcon className="size-3.5 shrink-0" />
                <span>
                  Desliza el calendario hacia los lados para verlo completo.
                </span>
              </div>
              <div className="calendar-scroll overflow-x-auto pb-2">
                <div className="flex flex-col gap-6">
                  {CALENDAR_MONTHS.map((month) => (
                    <MonthCalendar
                      key={month.key}
                      month={month}
                      predictionsByDay={predictionsByDay}
                      todayIso={todayIso}
                    />
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        <section>
          <div className="grid gap-4 md:grid-cols-[0.92fr_1.06fr_0.96fr]">
            {JULIO_GALLERY.map((photo) => (
              <div
                key={photo.src}
                className={`relative overflow-hidden rounded-[2rem] border border-border/70 bg-card/80 shadow-xl shadow-black/[0.04] ${photo.className}`}
              >
                <Image
                  src={photo.src}
                  alt=""
                  fill
                  aria-hidden
                  className="object-cover"
                  sizes="(min-width: 1024px) 30vw, (min-width: 768px) 33vw, 100vw"
                />
                <div className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-black/20 via-black/5 to-transparent" />
              </div>
            ))}
          </div>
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
                  {latestPredictions.map((prediction) => {
                    const predictionState = getPredictionDayState(
                      prediction.predictionDate,
                      todayIso,
                    );
                    const statusBadge = getPredictionStatusBadge(
                      prediction.predictionDate,
                      todayIso,
                    );

                    return (
                      <div
                        key={prediction.id}
                        className={cn(
                          "flex items-center gap-3 rounded-xl border px-3 py-3 transition-colors",
                          predictionState === "past" &&
                            "border-border/60 bg-muted/40",
                          predictionState === "today" &&
                            "border-amber-300/70 bg-amber-50/75",
                          predictionState === "future" &&
                            "border-border/70 bg-background/90",
                        )}
                      >
                        <Avatar
                          title={prediction.name}
                          className={cn(
                            predictionState === "past" && "opacity-60",
                            predictionState === "today" &&
                              "ring-1 ring-amber-300/60 ring-offset-1 ring-offset-amber-50",
                          )}
                        >
                          {prediction.avatarSrc ? (
                            <AvatarImage
                              src={prediction.avatarSrc}
                              alt={prediction.name}
                            />
                          ) : null}
                          <AvatarFallback>{prediction.initial}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <p
                            className={cn(
                              "truncate font-medium",
                              predictionState === "past" &&
                                "text-muted-foreground",
                            )}
                          >
                            {prediction.name}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {formatPredictionDate(prediction.predictionDate)}
                          </p>
                        </div>
                        <Badge
                          variant={statusBadge.variant}
                          className={statusBadge.className}
                        >
                          {statusBadge.label}
                        </Badge>
                      </div>
                    );
                  })}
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
                  piedra.
                </p>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-border/70 bg-background/90 px-3 py-3">
                <PartyPopperIcon className="mt-0.5" />
                <p>El que gana se lleva una vela aromatica Belie.</p>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-border/70 bg-background/90 px-3 py-3">
                <GemIcon className="mt-0.5" />
                <p>Solo se juega dentro de mayo y junio de 2026.</p>
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-border/70 bg-background/90 px-3 py-3">
                <MessageSquareWarning className="mt-0.5" />
                <p>
                  Si nos enteramos que Julio saboteó el juego para ganar lo
                  linchamos en la plaza Sandro.
                </p>
              </div>
            </CardContent>
          </Card>
        </section>
        <p className="text-end text-xs text-muted-foreground">
          Creado por{" "}
          <a
            className="underline"
            href="https://pablocoronel.dev"
            rel="noopener noreferrer"
          >
            Pablo Coronel
          </a>
        </p>
      </main>
    </div>
  );
}
