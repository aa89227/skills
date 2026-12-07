# Skills

A personal collection of reusable skill plugins for Claude Code, Codex, OpenCode, and the Pi coding agent.

> **⚠️ Personal Use Only**
> This repository is maintained for my own use. If you find something useful, feel free to fork it. I make no guarantees about updates, maintenance, or breaking changes.

## About

The skills provide specialized knowledge and workflows for software development and project delivery.

## Available Plugins

### 🔷 C# Best Practices
**Location:** `csharp-best-practices/`

C# 14 best practices skill plugin with dotnet CLI automation:
- Modern C# language features (C# 12/13/14)
- Best practices and patterns
- Dotnet CLI agent for build/test/publish operations
- High-density code examples

### 🔷 Git Operations
**Location:** `git-operations/`

Git workflow skill plugins:
- Commit message conventions
- Git worktree usage guide

### 🔷 Design System
**Location:** `design-system/`

Design System workflow skills for:
- Turning non-technical visual and interaction needs into internal Design System specifications
- Resolving Skill Catalog, Design System, and consumer project context
- Designing and evolving tokens and component contracts
- Routing React / Blazor implementation and conformance work
- Managing consumer change proposals and cross-project handoffs

## Installation

1. Clone this repository to your local machine
2. Follow Claude Code plugin installation instructions
3. Configure individual plugins as needed

## Pi coding agent

The repository is also installable as a Pi package:

```bash
pi install git:github.com/aa89227/skills
```

After installation, invoke a skill explicitly with `/skill:<skill-name>`, for example `/skill:ascii-flowchart`.

## OpenCode

Install the server plugin from GitHub using OpenCode V2 (tested with 2.4.5).

```bash
opencode plugin add github:aa89227/skills
```

This registers the same skills and supporting files as the other hosts. Mention a skill by its
unqualified name in a prompt, for example `@ask` or `@discuss`. A skill already registered under
the same ID keeps its existing definition.

```bash
opencode plugin update github:aa89227/skills
opencode plugin remove github:aa89227/skills
```

To install a specific revision, append `#` and the full Git commit hash to `github:aa89227/skills`.
The review workflow uses the bundled `workflow-review` launcher in OpenCode shell calls. Skills
that integrate with external tools such as GitHub CLI, .NET, or HERDR still require those tools.

## Structure

Each plugin follows this convention:
```
package.json                 # Pi and OpenCode package manifest
opencode/index.mjs            # OpenCode server plugin
plugin-name/
├── .claude-plugin/
│   └── plugin.json      # Plugin manifest
├── agents/              # Optional: specialized agents
├── skills/              # Skill definitions
│   └── skill-name/
│       └── SKILL.md     # Skill content
└── ...
```

## Requirements

- [Claude Code](https://claude.ai/code)
- Familiarity with Claude Code plugin system

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Disclaimer

These plugins are provided "as is" without warranty of any kind. Use at your own risk.
