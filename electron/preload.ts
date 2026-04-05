import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('emuration', {
  overlay: {
    toggle: (url?: string) => ipcRenderer.invoke('overlay:toggle', url),
  },

  scanner: {
    scan: (dirs: string[]) => ipcRenderer.invoke('scanner:scan', dirs),
    watch: (dirs: string[]) => ipcRenderer.invoke('scanner:watch', dirs),
    stopWatch: () => ipcRenderer.invoke('scanner:stop-watch'),
    onProgress: (cb: (game: unknown) => void) => ipcRenderer.on('scanner:progress', (_e, g) => cb(g)),
    onChanged: (cb: (ev: unknown) => void) => ipcRenderer.on('scanner:changed', (_e, ev) => cb(ev)),
  },

  emulator: {
    detect: () => ipcRenderer.invoke('emulator:detect'),
    launch: (opts: { romPath: string; platform: string; emulatorId?: string; extraArgs?: string[] }) =>
      ipcRenderer.invoke('emulator:launch', opts),
    list: () => ipcRenderer.invoke('emulator:list'),
  },

  settings: {
    load: () => ipcRenderer.invoke('settings:load'),
    save: (settings: unknown) => ipcRenderer.invoke('settings:save', settings),
    pickDirectory: () => ipcRenderer.invoke('settings:pick-directory'),
  },

  system: {
    isSteamDeck: () => ipcRenderer.invoke('system:isSteamDeck'),
    getBattery: () => ipcRenderer.invoke('system:getBattery'),
    onSuspend: (cb: () => void) => ipcRenderer.on('power:suspend', cb),
    onResume: (cb: () => void) => ipcRenderer.on('power:resume', cb),
  },

  shell: {
    open: (url: string) => ipcRenderer.invoke('shell:open', url),
  },
})
