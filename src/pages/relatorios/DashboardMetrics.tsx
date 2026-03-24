import { Card, CardContent } from '@/components/ui/card'
import { LucideIcon } from 'lucide-react'

export interface MetricItem {
  title: string
  value: string
  desc: string
  icon: LucideIcon
  color: string
}

export default function DashboardMetrics({ metrics }: { metrics: MetricItem[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {metrics.map((m, i) => (
        <Card
          key={i}
          className="hover:shadow-md transition-shadow border-l-4"
          style={{ borderLeftColor: m.color }}
        >
          <CardContent className="p-5">
            <div className="flex items-center justify-between space-x-2">
              <h3
                className="text-sm font-medium text-muted-foreground line-clamp-1"
                title={m.title}
              >
                {m.title}
              </h3>
              <div className="p-2 rounded-md bg-muted/50">
                <m.icon className="h-4 w-4" style={{ color: m.color }} />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-3xl font-bold">{m.value}</div>
              <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{m.desc}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
