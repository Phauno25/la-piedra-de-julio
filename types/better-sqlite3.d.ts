declare module "better-sqlite3" {
  namespace Database {
    interface RunResult {
      changes: number
      lastInsertRowid: number | bigint
    }

    interface Statement<Result = unknown> {
      all(...params: unknown[]): Result[]
      get(...params: unknown[]): Result | undefined
      run(...params: unknown[]): RunResult
    }

    interface Database {
      prepare(sql: string): Statement
      pragma(source: string): unknown
      exec(sql: string): this
    }
  }

  class Database implements Database.Database {
    constructor(filename: string, options?: Record<string, unknown>)
    prepare(sql: string): Database.Statement
    pragma(source: string): unknown
    exec(sql: string): this
  }

  export = Database
}
