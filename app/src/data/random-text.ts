import { useExecuteWorkflowNodeMutation } from '@unifyapps/app-builder-sdk/hooks/workflow'

const AUTOMATION_ID = '6a65054eab85b259ce633243'
const DATA_SOURCE_ID = 'e_6a661b4c17282b2fb934925d'
const RESOURCE_VERSION = 5574

type RandomTextBody = { random_text?: string }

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

  const body = (data?.response as { body?: RandomTextBody } | undefined)?.body
  const randomText = body?.random_text ?? null

  return { run, randomText, isPending, error, reset }
}
