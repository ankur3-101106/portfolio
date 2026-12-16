# MSWD notes rules

Apply these rules when creating or updating any notes in this subject (`index.mdx` and `u*.mdx`).

## 1. Operating System Tabs

When setup, installation, path configuration, or service commands differ by operating system, show them in Docusaurus tabs labeled **macOS**, **Windows**, and **Linux**. Keep shared commands and explanations once outside the tabs.

- **macOS:**
  - Use **Homebrew** (`brew`) as the primary CLI installation method (mentioning official `.pkg`/`.dmg` installers where helpful).
  - Use `brew services` (when managing background services) or direct foreground commands; raw `launchd` / `launchctl` init-system commands are generally not required.

- **Windows:**
  - Cover the applicable installation mechanisms cleanly using nested tabs or clearly labeled subsections—including **Official Installer / Script** (`.msi` / `.exe` wizard, `msiexec`, or official PowerShell `irm ... | iex` scripts where provided) and major Windows package managers (**winget**, **Chocolatey (`choco`)**, and **Scoop (`scoop`)**).
  - For daemons/servers, distinguish **Windows Service** management (`Start-Service` / `net start` / Services GUI) from **foreground terminal execution** (e.g., running `mongod` in PowerShell or Command Prompt).

- **Linux:**
  - **By Distribution (Package Management):** Always specify the target distro rather than presenting one distro's command as universal. Cover major distros as applicable—**Debian / Ubuntu** (`apt`), **Arch Linux** (`pacman` / AUR helpers like `yay` or `paru`), **Fedora / RHEL** (`dnf`), **openSUSE** (`zypper`), and **Alpine** (`apk`)—using nested tabs or clearly labeled subsections.
  - **By Init System (Services & Daemons):** When starting, stopping, or enabling background services on Linux, do not assume every system uses `systemd`. Show commands by init system—**systemd** (`systemctl`), **OpenRC** (`rc-service` / `rc-update`), and **SysVinit** (`service`)—alongside manual foreground execution where applicable.

## 2. JavaScript Runtime & Package Manager Tabs

- When JavaScript setup or execution commands differ by runtime or package manager, show **Node.js** (`npm` / `npx`) and **Bun** (`bun` / `bunx`) alternatives in tabs. Keep instructions and commands consistent with the selected environment.
- If both OS and JavaScript environment matter, use nested tabs or separate clearly labeled tab groups so every combination is unambiguous.

## 3. MDX Conventions

- Import `Tabs` from `@theme/Tabs` and `TabItem` from `@theme/TabItem` before using `<Tabs>` and `<TabItem>`.
- Give each `<TabItem>` a distinct `value` and a clear `label`, and give each `<Tabs>` group an appropriate `groupId` when synchronizing selections.
- Keep the MDX reminder comment at the top of each subject file so future notes follow these rules.
