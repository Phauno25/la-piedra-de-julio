import { BetForm } from "@/components/bet-form"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  BETTING_MONTHS_LABEL,
  formatPredictionDate,
  getPredictionDateConstraints,
} from "@/lib/constants"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export default function ApuestaPage() {
  const { hasOpenDates, max, min } = getPredictionDateConstraints()

  return (
    <div className="min-h-screen">
      <main className="mx-auto flex w-full max-w-2xl px-4 py-8 sm:px-6 lg:py-12">
        <Card className="w-full border border-border/70 bg-card/90 shadow-xl shadow-black/[0.03]">
          <CardHeader className="gap-3">
            <Badge variant="outline" className="w-fit">
              Formulario oficial
            </Badge>
            <CardTitle className="text-3xl">Realizar apuesta</CardTitle>
            <CardDescription>
              {hasOpenDates
                ? `${BETTING_MONTHS_LABEL}. Fechas futuras habilitadas desde ${formatPredictionDate(min)} hasta ${formatPredictionDate(max)}.`
                : `${BETTING_MONTHS_LABEL}. Ya no quedan fechas futuras habilitadas para apostar.`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <BetForm hasOpenDates={hasOpenDates} minDate={min} maxDate={max} />
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
