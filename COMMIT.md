# Commit Guidelines

This document defines the commit message conventions for [Cyber Security Corner](https://github.com/ankur3-101106/portfolio). All contributors should follow these guidelines to maintain a clean, consistent, and meaningful Git history.

## 1. Commit Message Format

This repository follows [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/).

```text
<type>(<scope>): <description>

[optional body]

[optional footer(s)]
```

The type and description are required. A scope is strongly recommended. The body and footers are optional unless additional context or breaking-change information is necessary.

```text
feat(hero): add interactive terminal command history
```

## 2. Commit Types

| Type | Purpose | Example |
| --- | --- | --- |
| `feat` | Introduce new functionality | `feat(projects): add repository links` |
| `fix` | Correct a bug or unintended behavior | `fix(navbar): resolve mobile overflow` |
| `docs` | Add or update written content or documentation | `docs(sm): add unit 1 notes` |
| `style` | Change code formatting without changing behavior | `style(hero): normalize indentation` |
| `refactor` | Restructure code without adding features or fixing bugs | `refactor(hero): extract terminal components` |
| `perf` | Improve performance | `perf(animations): reduce redundant animation updates` |
| `test` | Add or modify tests | `test(hooks): cover scroll cleanup` |
| `build` | Change dependencies, build tooling, or package configuration | `build(deps): update docusaurus dependencies` |
| `ci` | Change CI/CD workflows or deployment automation | `ci(deploy): pin bun version` |
| `chore` | Perform routine maintenance not covered by other types | `chore(repo): remove unused assets` |
| `revert` | Revert a previous commit | `revert(hero): remove terminal redesign` |

> Use `style` only for source formatting. A visible UI change is usually `feat` or `fix`, not `style`. Use `fix` for security fixes, and disclose sensitive vulnerabilities privately according to `SECURITY.md`.

## 3. Repository-Specific Scopes

Use lowercase, descriptive scopes. Prefer an existing scope where possible; introduce a new one only when it represents a distinct area of the project.

### Portfolio and UI

| Scope | Area |
| --- | --- |
| `portfolio` | Homepage composition and site-wide portfolio changes |
| `hero` | Hero section, interactive terminal, simulated neofetch |
| `about` | About section and skills |
| `experience` | Experience section |
| `projects` | Project cards and repository links |
| `certifications` | Certifications and badges |
| `contact` | Contact section and EmailJS integration |
| `matrix` | Matrix rain canvas effect |
| `dock` | SideDock navigation |
| `animations` | GSAP, Anime.js, Lenis and animation behavior |
| `hooks` | Shared React hooks |
| `ui` | Shared visual components and responsive design |
| `a11y` | Accessibility |

### Knowledge Base and Blog

| Scope | Area |
| --- | --- |
| `notes` | Changes affecting multiple subjects or the knowledge base generally |
| `sem-4`, `sem-5`, `sem-6` | Semester-wide content or organization |
| `os`, `ppfd`, `cry`, `ncs`, `se` | Semester 4 subject notes |
| `daa`, `mas`, `mfw`, `was`, `qr` | Semester 5 subject notes |
| `sm`, `ccs`, `rema`, `dfir`, `mswd`, `es`, `vac` | Semester 6 subject content, where applicable |
| `labs` | Cross-subject practical or lab content |
| `extras` | Additional learning resources |
| `blog` | Blog posts and editorial content |

For individual subjects, use the lowercase subject abbreviation. For new subjects or semesters, follow the same convention. Use the body to identify theory, lab, unit, or semester when the scope alone is insufficient.

### Infrastructure and Maintenance

| Scope | Area |
| --- | --- |
| `docusaurus` | Docusaurus configuration and presets |
| `theme` | Theme overrides and shared CSS |
| `navbar` | Navbar and live clock |
| `footer` | Footer configuration |
| `sidebar` | Documentation sidebar and category navigation |
| `search` | Local search and search page |
| `toc` | Table of contents and heading navigation |
| `mdx` | MDX processing and Remark/Rehype plugins |
| `math` | KaTeX and mathematical rendering |
| `mermaid` | Diagram rendering |
| `seo` | Metadata, indexing and social previews |
| `assets` | Images, fonts and static resources |
| `deps` | Dependencies and lockfiles |
| `deploy` | GitHub Actions and GitHub Pages deployment |
| `readme` | README documentation |
| `repo` | Repository policies and general maintenance |

## 4. Writing Good Commit Messages

- Use the imperative mood: `add`, `fix`, `update`, `remove`, `refactor`.
- Keep the description lowercase and omit the trailing period.
- Aim for a subject line of 72 characters or fewer, including type and scope.
- Describe what changed, not merely that a file was edited.
- Keep each commit focused on one logical change.
- Use a blank line before the body or footers.
- Wrap body text at approximately 72 characters.
- Explain the reason for a non-obvious change in the body.
- Do not include credentials, tokens, private information, or sensitive security details in commit messages or committed files.

| Avoid | Prefer |
| --- | --- |
| `update` | `docs(sm): expand unit 1 monitoring notes` |
| `fixed stuff` | `fix(contact): handle failed message submissions` |
| `changes in hero.jsx` | `refactor(hero): extract terminal command handling` |
| `new notes` | `docs(dfir): add file system forensics notes` |
| `updated packages` | `build(deps): update animation dependencies` |
| `final commit` | `ci(deploy): validate production build before publishing` |

## 5. Content vs. Application Changes

Because this project combines a portfolio with a knowledge base, choose the type based on the purpose of the change rather than its file extension.

| Change | Example |
| --- | --- |
| Add a new academic unit | `docs(ccs): add unit 2 cloud security notes` |
| Correct inaccurate study material | `docs(dfir): correct file system terminology` |
| Add a lab write-up | `docs(rema): add lab 2 analysis notes` |
| Add a new blog post | `docs(blog): publish linux performance article` |
| Reorganize a semester | `docs(sem-6): reorganize theory and lab content` |
| Add a new portfolio project card | `feat(projects): showcase ghostring` |
| Correct an incorrect project URL | `fix(projects): correct repository link` |
| Fix a broken documentation route | `fix(sidebar): restore semester navigation` |
| Add interactive MDX functionality | `feat(mdx): add reusable note components` |
| Improve page rendering speed | `perf(portfolio): optimize homepage rendering` |
| Update repository policies | `docs(repo): add commit guidelines` |

Ordinary prose additions and corrections use `docs`. A functional change to the website uses the appropriate application type, even if the affected file is MDX.

## 6. Commit Bodies and Footers

For complex changes, explain the motivation, implementation, or consequences in the body. Do not repeat the subject line.

```text
fix(animations): clean up lenis ticker callback

Store the GSAP ticker callback and remove the same reference during
component cleanup. This prevents redundant callbacks after navigation.
```

Reference related issues in a footer when applicable:

```text
fix(search): restore search result navigation

Closes #42
```

Use `Refs: #42` for a related issue that is not closed by the change. Issue numbers in this guide are illustrative.

## 7. Breaking Changes

Mark a breaking change with `!` after the type or scope and provide a `BREAKING CHANGE:` footer explaining the impact and migration path.

```text
feat(sidebar)!: restructure documentation routes

BREAKING CHANGE: Semester notes now use new URLs. Update existing
bookmarks and internal links to the new documentation paths.
```

Examples of potentially breaking changes include removing public documentation routes, changing required runtime versions, or removing supported component interfaces. Preserve or redirect established URLs where practical.

## 8. Reverting Changes

Use `git revert <commit-sha>` when reversing a published commit. Edit the generated message to follow the convention where appropriate, while retaining a reference to the original commit.

```text
revert(hero): remove terminal layout redesign

This reverts commit <original-commit-sha>.
```

Do not rewrite shared history merely to correct commit wording.

## 9. Pre-Commit Checklist

Before committing:

- [ ] Review changed files with `git status` and `git diff`.
- [ ] Stage only files relevant to the intended change.
- [ ] Review staged changes with `git diff --cached`.
- [ ] Verify that MDX, KaTeX, Mermaid, and internal links render correctly when affected.
- [ ] Check mobile responsiveness, themes, and accessibility for UI changes.
- [ ] Verify that dependencies and the Bun lockfile are synchronized when dependencies change.
- [ ] Run the production build for changes affecting site content, code, configuration, or dependencies.
- [ ] Ensure generated build output, local caches, and secrets are not staged.
- [ ] Write a meaningful Conventional Commit message.

```bash
bun install --frozen-lockfile
bun run build
```

For local development and production preview:

```bash
bun run start
bun run serve
```

`serve` requires a successful production build. Docusaurus is configured to fail builds on broken internal links. Follow the Bun-based deployment workflow; avoid unnecessary lockfile churn when using npm locally.

## 10. Branch Naming

Keep branch names short and descriptive, consistent with `Contributing.md`.

```text
feature/interactive-terminal
fix/mobile-navbar
docs/sem-6-notes
refactor/hero-components
perf/animation-optimization
ci/deployment-workflow
```

## 11. Recommended Git Workflow

```bash
git switch -c docs/commit-guidelines
git status
git diff
git add COMMIT.md
git diff --cached
git commit -m "docs(repo): add repository-specific commit guidelines"
git push -u origin docs/commit-guidelines
```

Open a pull request when contributing through a branch. The existing deployment workflow builds and publishes the site when changes reach `main`.

## 12. Enforcement

These conventions are contribution guidelines. The repository's current build workflow does not automatically validate commit messages. If automated enforcement is introduced, its configuration should follow this document and be documented separately.

---

**Keep commits atomic, descriptive, and consistent. Every commit should explain a meaningful change to the repository.**
