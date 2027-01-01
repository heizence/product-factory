import { TIME_ZONE } from '../../shared/site'
import { sql } from '../db'

export type Retention = { cohort: number; returned: number }
export type Stats = {
  totalUsers: number
  signupsToday: number
  activeToday: number
  active7: number
  active30: number
  day1: Retention
  day7: Retention
  daily: { day: string; signups: number; active: number }[]
}

const today = sql`(now() AT TIME ZONE ${TIME_ZONE})::date`
const signupDay = sql`(u."createdAt" AT TIME ZONE ${TIME_ZONE})::date`

// 가입 n일 뒤에 다시 온 사람. n일째가 완전히 지난, 최근 30일 안의 가입자만 센다.
async function retention(n: number): Promise<Retention> {
  const [row] = await sql<Retention[]>`
    SELECT count(*)::int AS cohort,
           count(*) FILTER (WHERE EXISTS (
             SELECT 1 FROM user_activity a WHERE a.user_id = u.id AND a.day = ${signupDay} + ${n}::int
           ))::int AS returned
    FROM "user" u
    WHERE ${signupDay} + ${n}::int < ${today} AND ${signupDay} >= ${today} - 30`
  return row
}

export async function getStats(): Promise<Stats> {
  const [[users], [active], day1, day7, daily] = await Promise.all([
    sql<{ totalUsers: number; signupsToday: number }[]>`
      SELECT count(*)::int AS "totalUsers",
             count(*) FILTER (WHERE ${signupDay} = ${today})::int AS "signupsToday"
      FROM "user" u`,
    sql<{ activeToday: number; active7: number; active30: number }[]>`
      SELECT count(DISTINCT user_id) FILTER (WHERE day = ${today})::int AS "activeToday",
             count(DISTINCT user_id) FILTER (WHERE day > ${today} - 7)::int AS active7,
             count(DISTINCT user_id)::int AS active30
      FROM user_activity WHERE day > ${today} - 30`,
    retention(1),
    retention(7),
    sql<Stats['daily']>`
      SELECT to_char(d.day, 'YYYY-MM-DD') AS day,
             (SELECT count(*)::int FROM "user" u WHERE ${signupDay} = d.day) AS signups,
             (SELECT count(*)::int FROM user_activity a WHERE a.day = d.day) AS active
      FROM (SELECT ${today} - n AS day FROM generate_series(0, 13) n) d
      ORDER BY d.day DESC`,
  ])
  return { ...users, ...active, day1, day7, daily }
}
