export function superviseDevProcesses(
  processes,
  {
    signalSource = process,
    log = message => console.error(message),
    shutdownGraceMs = 300,
    shutdownTimeoutMs = 5_000,
  } = {},
) {
  let stopping = false
  const stopRequested = new Set()
  const shutdownTimers = new Map()
  let shutdownGraceTimer

  function isRunning(child) {
    return child.exitCode === null && child.signalCode === null
  }

  function stopChild(child, signal) {
    if (!isRunning(child) || stopRequested.has(child)) return
    stopRequested.add(child)

    try {
      if (!child.kill(signal)) return
    } catch (error) {
      log(`Could not stop ${child.devProcessName}: ${error.message}`)
      return
    }

    const timer = setTimeout(() => {
      if (!isRunning(child)) return
      log(`${child.devProcessName} did not stop after ${signal}; forcing shutdown.`)
      try {
        child.kill('SIGKILL')
      } catch (error) {
        log(`Could not force-stop ${child.devProcessName}: ${error.message}`)
      }
    }, shutdownTimeoutMs)
    timer.unref()
    shutdownTimers.set(child, timer)
  }

  function beginShutdown(exitCode, signal) {
    if (stopping) return
    stopping = true
    signalSource.exitCode = exitCode

    if (signal === 'SIGINT') {
      shutdownGraceTimer = setTimeout(() => {
        for (const { child } of processes) stopChild(child, 'SIGTERM')
      }, shutdownGraceMs)
      shutdownGraceTimer.unref()
      return
    }

    for (const { child } of processes) stopChild(child, signal)
  }

  for (const { name, child } of processes) {
    child.devProcessName = name
    let startupFailed = false

    child.once('error', error => {
      if (stopping) return
      startupFailed = true
      if (name === 'Vite') {
        log(`Vite failed to start: ${error.message}. The API remains running; resolve the Vite error and restart it. Press Ctrl+C to stop the API.`)
        return
      }

      log(`API failed to start: ${error.message}. Stopping Vite.`)
      beginShutdown(1, 'SIGTERM')
    })

    child.once('close', (code, signal) => {
      const timer = shutdownTimers.get(child)
      if (timer) clearTimeout(timer)
      shutdownTimers.delete(child)
      if (stopping && processes.every(({ child:processChild }) => !isRunning(processChild))) {
        clearTimeout(shutdownGraceTimer)
      }

      if (stopping || startupFailed) return
      if (signal === 'SIGINT' || signal === 'SIGTERM') {
        beginShutdown(0, signal)
        return
      }

      if (name === 'Vite') {
        log(`Vite stopped unexpectedly (${signal || `exit ${code}`}). The API remains running; check Vite's output for the startup error. Press Ctrl+C to stop the API.`)
        return
      }

      log(`API stopped unexpectedly (${signal || `exit ${code}`}). Stopping Vite.`)
      beginShutdown(1, 'SIGTERM')
    })
  }

  signalSource.on('SIGINT', () => beginShutdown(0, 'SIGINT'))
  signalSource.on('SIGTERM', () => beginShutdown(0, 'SIGTERM'))
}
