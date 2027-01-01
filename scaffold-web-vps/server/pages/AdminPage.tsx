import { formatRate } from '../../shared/format'
import { site } from '../../shared/site'
import type { Stats } from '../services/stats'
import { Document } from './Layout'

const Item = ({ label, value }: { label: string; value: string | number }) => (
  <div className="border p-4">
    <dt className="text-sm">{label}</dt>
    <dd className="mt-1 text-xl font-bold tabular-nums">{value}</dd>
  </div>
)

export function AdminPage({ stats }: { stats: Stats }) {
  return (
    <Document title={`회원 통계 - ${site.name}`} noindex>
      <main className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="text-2xl font-bold">회원 통계</h1>
        <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Item label="전체 가입자" value={stats.totalUsers} />
          <Item label="오늘 가입" value={stats.signupsToday} />
          <Item label="오늘 활동" value={stats.activeToday} />
          <Item label="7일 활동" value={stats.active7} />
          <Item label="30일 활동" value={stats.active30} />
          <Item label="가입 다음 날 재방문" value={formatRate(stats.day1.returned, stats.day1.cohort)} />
          <Item label="가입 7일 뒤 재방문" value={formatRate(stats.day7.returned, stats.day7.cohort)} />
        </dl>
        <p className="mt-2 text-sm">재방문은 최근 30일 안에 가입한 사람 기준입니다.</p>
        <table className="mt-8 w-full text-left tabular-nums">
          <caption className="text-left font-bold">최근 14일</caption>
          <thead>
            <tr className="border-b">
              <th scope="col" className="py-2">날짜</th>
              <th scope="col">가입</th>
              <th scope="col">활동</th>
            </tr>
          </thead>
          <tbody>
            {stats.daily.map((d) => (
              <tr key={d.day} className="border-b">
                <td className="py-2">{d.day}</td>
                <td>{d.signups}</td>
                <td>{d.active}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </main>
    </Document>
  )
}
