# Starblast Web (GPU) — Native Manager Fallback

This repository preserves the existing Electron 18 application recovered from the Windows project at `Documents\Starblast-Web-GPU\electron18-trial`. It is not a replacement application.

## Architecture

- **Electron entry point:** `main.js`
- **Electron version:** 18.3.15, pinned in `package.json` and `package-lock.json`
- **Renderer/bootstrap modules:** `src/`
- **Preload bridge:** `preload.js` and `src/preload/`
- **Native userscript manager:** `userscript-manager.js` and `Userscripts/`
- **GENESIS integration:** `Userscripts/b4cd7388af13dd9bd1836bf968b59088.user.js`, `src/genesis-cooldown.js`, and the userscript bridge
- **GPU compatibility:** `src/gpu-and-flags.js` preserves ANGLE with D3D9, WebGL enablement, and the existing GPU blocklist override. Do not remove these settings without an explicit compatibility decision.
- **Local state:** `profile/` and `Userscripts/data/` remain machine-local and are intentionally excluded from source control.

## Development and verification

From this directory on Windows PowerShell:

```powershell
npm ci
npx electron . --gpu-test
npx electron . --native-userscripts
```

The GPU test writes a local diagnostic report. The normal launcher uses the existing `main.js` entry point and preserves the Native Manager Fallback behavior. The current project does not contain an Electron Builder/Forge configuration or an installer script, so no installer is claimed here; installation is performed as a launcher pointing at the pinned Electron runtime and this project directory.

## Hardware compatibility

The application was tuned for legacy GPU compatibility on Windows. The runtime applies `use-gl=angle`, `use-angle=d3d9`, `ignore-gpu-blocklist`, and `enable-webgl`, plus the existing native-mode networking/runtime switches. Direct3D9Ex availability is checked by the application before normal startup.

## Repository hygiene

`node_modules`, downloaded Electron/runtime binaries, local profiles, generated reports, historical backup directories, logs, and user-specific GENESIS data are excluded. The original project and all backups remain untouched on the Windows machine.
