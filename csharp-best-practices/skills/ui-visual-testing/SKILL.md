---
name: ui-visual-testing
description: |
  Define and verify visual checkpoints for .NET UI journeys. Use when a browser test needs
  BDD scenarios with named screenshots, frontend or UX review, and Playwright artifact
  verification, including multistep forms and other workflows.
license: MIT
metadata:
  author: aa89227
  version: "1.0"
  tags: ["testing", "bdd", "ui", "playwright", "screenshots"]
---

# UI Visual Testing

## 1. Define the scenario and its screenshots

Follow [test-conventions](../test-conventions/SKILL.md) for the test method and its separate
`[Description]`. Add `Visual: <checkpoint-id>` directly below the `Then` that establishes the
state to capture. Give each checkpoint a stable ID unique within its scenario. Describe the
capture scope and the visible requirement. Specify a viewport, theme, locale, or data variant
when it matters to that requirement.

Use successive `When` and `Then` pairs for one user journey. Assert each meaningful transition
and add screenshots where a visible requirement warrants one. Common reasons to capture an
intermediate state include progress feedback, error placement, focus indicators, responsive
layout, and content clipping. Check interaction, accessible names, and focus with browser
assertions. Capture their appearance when that is part of the requirement.

```text
Given: The applicant starts a new application
When: The applicant completes form A and continues
Then: Form B opens and the progress indicator shows step 2
Visual: form-b-open — Capture the progress indicator and form B heading.
  The current step is visually distinct and the heading is fully readable.
When: The applicant completes form B and continues
Then: Form C opens
When: The applicant completes form C and submits the application
Then: The receipt shows completion and an application number
Visual: application-result — Capture the receipt summary.
  The completion status and application number are fully readable.
```

Include navigation to a confirmation URL in the journey when it is part of the user's flow. If
resuming a partially completed form is a requirement, give it its own scenario that leaves the
flow and reopens the draft. When the requirement is an immediate write and the URL or API is only
a test probe, verify persistence through a separate read while keeping the user's browser on its
current step.

## 2. Review the draft and implement the test

Before implementation, ask one independent frontend or UX agent to review the affected
scenarios together. Supply the user requirements, BDD, proposed checkpoints, and available
design references. Ask for concrete edits to the trigger state, capture scope, and visible
criteria, plus any missing state that affects the user's journey. Ask the reviewer to flag
product decisions, such as whether a control must remain visible without scrolling. Resolve
those from the agreed requirements or ask the user when the answer materially affects acceptance.
Integrate the review and keep the agreed behavior and appearance in `[Description]`.

Use the host's available delegation mechanism. If independent review is unavailable, use the
same criteria to continue the work and report that independent review is pending.

Write the test first, observe the expected failure for the missing behavior, and implement the
UI using the project's TDD workflow. Follow [playwright-e2e-testing](../playwright-e2e-testing/SKILL.md)
for Playwright infrastructure and .NET patterns. In each `// Assert` phase, verify the step's
outcome, wait for the intended state to render, and capture any checkpoint defined for it.

## 3. Run the journey and verify the artifacts

- Produce a PNG per declared checkpoint and declared variant. Use the same ID in the
  description, capture call, and filename. Keep filenames scoped to their scenario and variant
  to prevent overwrites. For example, `artifacts/ui-visual/<scenario>/<checkpoint-id>.png`.
- Match the artifact to its step and confirm it came from the current run. Report missing,
  duplicate, or misnamed screenshots and any capture after the intended state changed.
- Ask the frontend or UX reviewer, preferably the draft reviewer, to inspect the first actual
  screenshots in journey order against their `Visual` criteria. Supply the ordered IDs, criteria,
  and image paths. Record which checkpoints meet their criteria and which need correction, then
  fix and rerun the affected scenario. Report any checkpoint whose image could not be reviewed.
- When the project uses visual regression, use the reviewed images to establish or update its
  baselines. Follow the [Playwright visual regression reference](../playwright-e2e-testing/references/visual-regression.md)
  for stable rendering and image comparison. Report behavior results, artifact paths, and any
  visual findings by checkpoint ID.
