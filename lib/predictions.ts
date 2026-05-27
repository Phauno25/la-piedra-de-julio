import { db, type PredictionRow } from "@/lib/db"

export type Prediction = {
  id: number
  name: string
  email: string
  predictionDate: string
  avatarSrc: string | null
  createdAt: string
  updatedAt: string
  initial: string
}

type SavePredictionInput = {
  name: string
  email: string
  predictionDate: string
}

function toPrediction(row: PredictionRow): Prediction {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    predictionDate: row.prediction_date,
    avatarSrc: row.avatar_src,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    initial: row.name.trim().charAt(0).toUpperCase() || "?",
  }
}

const listPredictionsStatement = db.prepare(`
  SELECT id, name, email, prediction_date, avatar_src, created_at, updated_at
  FROM predictions
  ORDER BY prediction_date ASC, name COLLATE NOCASE ASC
`)

const findPredictionByEmailStatement = db.prepare(`
  SELECT id, name, email, prediction_date, avatar_src, created_at, updated_at
  FROM predictions
  WHERE email = ?
`)

const findPredictionByIdStatement = db.prepare(`
  SELECT id, name, email, prediction_date, avatar_src, created_at, updated_at
  FROM predictions
  WHERE id = ?
`)

const savePredictionStatement = db.prepare(`
  INSERT INTO predictions (name, email, prediction_date, created_at, updated_at)
  VALUES (@name, @email, @predictionDate, @timestamp, @timestamp)
  ON CONFLICT(email) DO UPDATE SET
    name = excluded.name,
    prediction_date = excluded.prediction_date,
    updated_at = excluded.updated_at
`)

const updateAvatarStatement = db.prepare(`
  UPDATE predictions
  SET avatar_src = @avatarSrc,
      updated_at = @updatedAt
  WHERE id = @id
`)

export function listPredictions() {
  return listPredictionsStatement
    .all()
    .map((row) => toPrediction(row as PredictionRow))
}

export function savePrediction(input: SavePredictionInput) {
  const timestamp = new Date().toISOString()

  savePredictionStatement.run({
    ...input,
    timestamp,
  })

  const saved = findPredictionByEmailStatement.get(input.email) as
    | PredictionRow
    | undefined

  if (!saved) {
    throw new Error("Prediction was not saved.")
  }

  return toPrediction(saved)
}

export function updatePredictionAvatar(id: number, avatarSrc: string | null) {
  updateAvatarStatement.run({
    id,
    avatarSrc,
    updatedAt: new Date().toISOString(),
  })

  const updated = findPredictionByIdStatement.get(id) as PredictionRow | undefined

  return updated ? toPrediction(updated) : null
}
