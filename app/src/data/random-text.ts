import { useExecuteWorkflowNodeMutation } from '@unifyapps/app-builder-sdk/hooks/workflow'

const AUTOMATION_ID = '6a65054eab85b259ce633243'
const DATA_SOURCE_ID = 'e_6a661b4c17282b2fb934925d'
const RESOURCE_VERSION = 5574

export function useRandomText() {
  const { mutateAsync, data, isPending, error, reset } = useExecuteWorkflowNodeMutation()

  const run = () =>
    mutateAsync({
      data: {
        context: {
          appName: 'callables',
          resourceName: 'callables_call_automation',
          resourceVersion: RESOURCE_VERSION,
        },
        id: DATA_SOURCE_ID,
        inputs: {
          automationId: AUTOMATION_ID,
          version: '-1',
          runtimeConnections: {},
          parameters: {
            __internals__: {
              m: 'BUILDER',
              s: 'global-page-of-code-builder',
              c: 'PLATFORM',
              p: 'browser',
            },
          },
          synchronous: true,
        },
        options: {},
      },
    })

  const randomText = extractRandomText(data)

  return { run, randomText, isPending, error, reset }
}

function extractRandomText(data: unknown): string | null {
  if (!data || typeof data !== 'object') return null
  const found = findKey(data, 'random_text')
  return typeof found === 'string' ? found : null
}

// The execute-node envelope wraps the automation output at a depth that can vary
// (response.body, output, result…). Walk the object tree and pick the field by name.
function findKey(node: unknown, key: string, depth = 0): unknown {
  if (depth > 6 || !node || typeof node !== 'object') return undefined
  const record = node as Record<string, unknown>
  if (typeof record[key] === 'string') return record[key]
  for (const value of Object.values(record)) {
    const nested = findKey(value, key, depth + 1)
    if (nested !== undefined) return nested
  }
  return undefined
}
