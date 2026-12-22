/**
 * This file is executed as a separate process using `tsx` and `child_process.exec`
 * From the parent cypress process, in taskManager.ts
 * This is mandatory as cypress does not allows for typescript paths alias to be used
 * in the main cypress process and we need our packages imported correctly in the "tasks"
 * we need to execute.
 */

import { logToFile } from '@e2e/support/log-to-file'
import { type TaskName, tasks } from '@e2e/tasks/tasks'
import {
  decodeSerializableState,
  type EncodedState,
  encodeSerializableState,
} from '@/libraries/etat-encode'

const taskExecutor = (): Promise<unknown> => {
  const task = process.argv[2] as TaskName
  const input = process.argv[3] as EncodedState<unknown>

  logToFile('EXECUTING TASK', { task, input })
  if (!task) {
    throw new Error('No task name provided')
  }
  if (!input) {
    throw new Error('No input provided')
  }
  const parsedInput = decodeSerializableState(input, '_empty')
  if (parsedInput === '_empty') {
    throw new Error('No valid serialized input provided')
  }

  const executor = tasks[task]
  if (!executor) {
    throw new Error(`No task executor found for ${task}`)
  }
  return executor(parsedInput as never)
}

Promise.resolve()
  .then(taskExecutor)
  .then((result) => {
    // Output result must be the last stdout output to pass to other process
    // biome-ignore lint/suspicious/noConsole: job output
    console.log(encodeSerializableState(result))
    process.exit(0)
  })
  .catch((error) => {
    // biome-ignore lint/suspicious/noConsole: job output
    console.error(error)
    logToFile({ error: error as unknown })
    process.exit(1)
  })
