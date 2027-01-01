import postgres from 'postgres'
import { config } from './config'

// 값은 반드시 sql`... ${값}` 형태로 넣는다. 파라미터로 전달되어 SQL 인젝션을 막는다.
export const sql = postgres(config.databaseUrl, { max: 10, onnotice: () => {} })
