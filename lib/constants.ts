export const APP_TIME_ZONE = "America/Argentina/Buenos_Aires"
export const BETTING_START = "2026-05-01"
export const BETTING_END = "2026-06-30"
export const BETTING_MONTHS_LABEL = "Mayo y Junio 2026"

export const WEEKDAY_LABELS = ["Lun", "Mar", "Mie", "Jue", "Vie", "Sab", "Dom"]

export type CalendarDay = {
  day: number
  iso: string
  label: string
}

export type CalendarMonth = {
  key: string
  label: string
  monthIndex: number
  year: number
  days: CalendarDay[]
}

function buildMonthDays(
  year: number,
  monthIndex: number,
  monthName: string
): CalendarDay[] {
  const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate()

  return Array.from({ length: daysInMonth }, (_, index) => {
    const day = index + 1
    const paddedMonth = String(monthIndex + 1).padStart(2, "0")
    const paddedDay = String(day).padStart(2, "0")

    return {
      day,
      iso: `${year}-${paddedMonth}-${paddedDay}`,
      label: `${day} de ${monthName}`,
    }
  })
}

export const CALENDAR_MONTHS: CalendarMonth[] = [
  {
    key: "2026-05",
    label: "Mayo 2026",
    monthIndex: 4,
    year: 2026,
    days: buildMonthDays(2026, 4, "mayo"),
  },
  {
    key: "2026-06",
    label: "Junio 2026",
    monthIndex: 5,
    year: 2026,
    days: buildMonthDays(2026, 5, "junio"),
  },
]

export const ALL_CALENDAR_DAYS = CALENDAR_MONTHS.flatMap((month) => month.days)

const SUPPORTED_DATES = new Set(ALL_CALENDAR_DAYS.map((day) => day.iso))
const FORMATTED_DATES = new Map(
  ALL_CALENDAR_DAYS.map((day) => [day.iso, day.label] as const)
)

function formatDateInTimeZone(date: Date) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: APP_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })

  const parts = formatter.formatToParts(date)
  const year = parts.find((part) => part.type === "year")?.value
  const month = parts.find((part) => part.type === "month")?.value
  const day = parts.find((part) => part.type === "day")?.value

  if (!year || !month || !day) {
    throw new Error("Could not format date in app timezone.")
  }

  return `${year}-${month}-${day}`
}

function addDaysToIsoDate(value: string, amount: number) {
  const [year, month, day] = value.split("-").map(Number)

  return formatDateInTimeZone(
    new Date(Date.UTC(year, month - 1, day + amount, 12, 0, 0))
  )
}

export function getTodayInAppTimeZone() {
  return formatDateInTimeZone(new Date())
}

export function getPredictionDateConstraints(todayIso = getTodayInAppTimeZone()) {
  const nextDay = addDaysToIsoDate(todayIso, 1)
  const min = nextDay > BETTING_START ? nextDay : BETTING_START
  const max = BETTING_END

  return {
    todayIso,
    min,
    max,
    hasOpenDates: min <= max,
  }
}

export function isSupportedPredictionDate(value: string) {
  return SUPPORTED_DATES.has(value)
}

export function formatPredictionDate(value: string) {
  return FORMATTED_DATES.get(value) ?? value
}

export function getMonthFirstWeekdayOffset(year: number, monthIndex: number) {
  return (new Date(Date.UTC(year, monthIndex, 1)).getUTCDay() + 6) % 7
}
