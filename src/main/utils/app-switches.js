import { app } from 'electron';

export function applyAppSwitches () {
  app.commandLine.appendSwitch('inspect', '9229')
  app.commandLine.appendSwitch('remote-debugging-port', '9222')
  app.commandLine.appendSwitch('--no-sandbox')
  app.commandLine.appendSwitch('--disable-gpu')
  app.commandLine.appendSwitch('disable-site-isolation-trials')
  app.commandLine.appendSwitch('disable-features', 'OutOfBlinkCors')
  app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required')
}
