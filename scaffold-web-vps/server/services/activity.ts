import { TIME_ZONE } from '../../shared/site'
import { sql } from '../db'

// 사용자마다 하루 한 줄만 남긴다
export async function recordActivity(userId: string) {
  await sql`
    INSERT INTO user_activity (user_id, day)
    VALUES (${userId}, (now() AT TIME ZONE ${TIME_ZONE})::date)
    ON CONFLICT DO NOTHING`
}
