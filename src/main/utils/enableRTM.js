import { execFileSync } from 'child_process'
import { app } from 'electron'

import os from 'os';

export function enableWindows7Compatibility() {
  if (process.platform !== 'win32') {
    return false
  }

  const release = os.release()
  const build = Number(release.split('.')[2])

  if (build < 22000) {
    return false
  }

  const exePath = app.getPath('exe')
  const registryKey = 'HKCU\\Software\\Microsoft\\Windows NT\\CurrentVersion\\AppCompatFlags\\Layers'

  try {
    let currentValue = ''

    try {
      const output = execFileSync('reg.exe', ['QUERY', registryKey, '/v', exePath], {
        windowsHide: true,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore']
      })

      const match = output.match(/REG_SZ\s+(.+)/i)
      currentValue = match?.[1]?.trim() ?? ''
    } catch (e) {}

    if (currentValue.split(/\s+/).includes('WIN7RTM')) {
      return false
    }

    execFileSync('reg.exe', [
      'ADD',
      registryKey,
      '/v', exePath,
      '/t', 'REG_SZ',
      '/d', '~ WIN7RTM',
      '/f'
    ], {
      windowsHide: true,
      stdio: 'ignore'
    })

    return true
  } catch (error) {
    console.error('Compatibility mode error:', error)
    return false
  }
}
