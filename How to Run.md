# How to Run — Starblast Web (GPU)

## Before you start

This is a portable Windows 64-bit build. It does not require Node.js or Git.

The GitHub repository and release are private. Your GitHub account must be added as a collaborator before you can open the release page or download the package. GitHub does not support anonymous "anyone with the link" access for a private repository.

## Download and run

1. Sign in to GitHub with the account that the repository owner added as a collaborator.
2. Open the release page:

   <https://github.com/Abdelalim07/starblast-web-gpu-native-manager-fallback/releases>

3. Open the latest release and download:

   `Starblast-Web-GPU-Native-Manager-Fallback-v1.0.1-win-x64.zip`

4. Extract the complete ZIP file to a writable folder, such as Desktop or Documents.
5. Open the extracted folder.
6. Run:

   `Launch-Starblast-Web-GPU.cmd`

Keep `electron.exe` and the `app` folder together. Do not move either one separately.

## Included features

- Electron 18.3.15.
- Starblast Web (GPU) — Native Manager Fallback.
- Existing GENESIS integration.
- Legacy ANGLE and D3D9 GPU compatibility settings.
- No owner account data or local user profile data is included in the package.

Local user data is created on the computer running the application at:

`app\profile`

## Windows security warning

If Windows SmartScreen shows a warning, first confirm that the ZIP came from the official GitHub Release page and that its SHA-256 value matches the value published in the release. Do not run files from an unknown source.

## Verify the download

Run this in PowerShell after downloading the ZIP:

```powershell
Get-FileHash .\Starblast-Web-GPU-Native-Manager-Fallback-v1.0.1-win-x64.zip -Algorithm SHA256
```

## Troubleshooting

- **The application does not open:** Make sure the complete ZIP was extracted, then run the `.cmd` file from the extracted folder.
- **A file is missing:** Extract the ZIP again with 7-Zip or File Explorer. Do not run the application directly from inside the ZIP file.
- **Graphics problems:** Use Windows 10/11 64-bit and update the graphics driver. The application preserves ANGLE/D3D9 compatibility settings for legacy hardware.
- **The GitHub link cannot be opened:** The signed-in GitHub account has not been added to the private repository. Ask the owner to add it under **Settings → Collaborators**.

## GitHub privacy

The repository and release are Private. Sharing the GitHub URL alone does not grant access. People who are allowed to use the package must be added as repository collaborators.

If anyone who has the link must be able to download the file without a GitHub account or invitation, the release must be Public or the file must be hosted by a service that supports private, unlisted links. GitHub does not provide a "Private but accessible to anyone with the link" setting.
