import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('emuration', {
  overlay: {
    toggle: (url?: string) => ipcRenderer.invoke('overlay:toggle', url),
  },
  game: {
    launch: (addonPath: string, romPath: string) =>
      ipcRenderer.invoke('game:launch', addonPath, romPath),
  },
  shell: {
    open: (url: string) => ipcRenderer.invoke('shell:open', url),
  }
})
