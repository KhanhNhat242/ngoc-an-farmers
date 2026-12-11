import { MongoMemoryServer } from 'mongodb-memory-server'
import type { TestProject } from 'vitest/node'

declare module 'vitest' {
  export interface ProvidedContext {
    mongoUri: string
  }
}

/** Test chạy trên MongoDB trong bộ nhớ, không đụng Atlas. */
export default async function setup(project: TestProject) {
  const mongo = await MongoMemoryServer.create()
  project.provide('mongoUri', mongo.getUri())
  return async () => {
    await mongo.stop()
  }
}
