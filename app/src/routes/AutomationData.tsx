import { AlertCircle, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useRandomText } from '@/data/random-text'

const RESULT_TAB = 'result'

export default function AutomationData() {
  const { run, randomText, isPending, error } = useRandomText()

  const handleFetch = () => {
    void run()
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header className="space-y-2">
        <h1 className="font-heading text-3xl font-extrabold tracking-tight text-foreground">
          Automation Data
        </h1>
        <p className="max-w-prose text-muted-foreground">
          Run the connected automation and view its response below.
        </p>
      </header>

      <div className="flex items-center gap-3">
        <Button onClick={handleFetch} disabled={isPending} className="gap-2">
          <Sparkles className="size-4" />
          {isPending ? 'Fetching…' : 'Fetch data'}
        </Button>
      </div>

      <Tabs defaultValue={RESULT_TAB} className="w-full">
        <TabsList>
          <TabsTrigger value={RESULT_TAB}>Result</TabsTrigger>
        </TabsList>
        <TabsContent value={RESULT_TAB} className="pt-4">
          <AutomationResult
            isPending={isPending}
            error={error}
            randomText={randomText}
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}

type ResultProps = {
  isPending: boolean
  error: unknown
  randomText: string | null
}

function AutomationResult({ isPending, error, randomText }: ResultProps) {
  if (isPending) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-5 w-1/2" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-destructive">
        <AlertCircle className="mt-0.5 size-5 shrink-0" />
        <div>
          <p className="font-medium">Couldn’t fetch data</p>
          <p className="text-sm opacity-90">
            {error instanceof Error ? error.message : 'Please try again.'}
          </p>
        </div>
      </div>
    )
  }

  if (!randomText) {
    return (
      <div className="rounded-lg border border-dashed border-border p-10 text-center">
        <Sparkles className="mx-auto size-6 text-muted-foreground" />
        <p className="mt-3 font-medium text-foreground">No data yet</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Press “Fetch data” to run the automation.
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-lg border border-border bg-card p-6">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Random Text
      </p>
      <p className="mt-2 text-lg leading-relaxed text-foreground">{randomText}</p>
    </div>
  )
}
