import { useT } from '@/lib/i18n'
import { GradeBars } from '@/module/students/components/GradeBars'
import { SignupsChart } from '@/module/students/components/SignupsChart'
import { StatTiles } from '@/module/students/components/StatTiles'
import { StudentsTable } from '@/module/students/components/StudentsTable'
import { useStudentStats } from '@/module/students/hook'

export default function Students() {
  const t = useT()
  const { data: stats } = useStudentStats()
  return (
    <div className="mx-auto max-w-7xl space-y-5 p-6 lg:p-8">
      <h1 className="text-2xl font-bold">{t('students.title')}</h1>
      <StatTiles stats={stats} />
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SignupsChart />
        </div>
        <GradeBars stats={stats} />
      </div>
      <StudentsTable />
    </div>
  )
}
