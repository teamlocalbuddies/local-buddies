import { FlowScreen } from '@/components/layout/flow-screen'

type NowUpdatingProps = {
  title: string
  backHref: string
}

export function NowUpdating({ title, backHref }: NowUpdatingProps) {
  return (
    <FlowScreen title={title} titleClassName="text-lg font-semibold" backHref={backHref}>
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <p className="text-base text-muted-foreground">Now updating…</p>
      </div>
    </FlowScreen>
  )
}
