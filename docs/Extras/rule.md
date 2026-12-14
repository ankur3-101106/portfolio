# MSWD notes rules

Apply these rules when creating or updating any notes in this subject (`index.mdx` and `u*.mdx`).

- When a command differs by operating system, show the applicable commands in Docusaurus tabs labeled **macOS**, **Windows**, and **Linux**. Use the correct shell syntax and paths for each platform; do not present one platform's command as universal.
- When JavaScript setup or execution commands differ by runtime/package manager, show **Node.js** and **Bun** alternatives in tabs (for example, `npm`/`npx` versus `bun`/`bunx`). Keep instructions and commands consistent with the selected environment.
- Only use tabs for meaningful differences; shared commands and explanations can appear once outside the tabs. If both OS and JavaScript environment matter, make each alternative unambiguous (for example, use nested tabs or separate tab groups).
- In MDX, import `Tabs` from `@theme/Tabs` and `TabItem` from `@theme/TabItem` before using `<Tabs>` and `<TabItem>`; give each tab a distinct `value` and a clear `label`.
- Keep the MDX reminder comment at the top of each subject file so future notes follow these rules.
