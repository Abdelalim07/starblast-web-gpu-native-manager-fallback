'use strict';
const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('desktopControl',Object.freeze({state:()=>ipcRenderer.invoke('sk-desktop-control','state'),save:settings=>ipcRenderer.invoke('sk-desktop-control','save',settings),run:id=>ipcRenderer.invoke('sk-desktop-control','run',id),diagnostics:()=>ipcRenderer.invoke('sk-desktop-control','diagnostics')}));