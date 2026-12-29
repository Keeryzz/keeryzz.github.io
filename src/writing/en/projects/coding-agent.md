---
title: "Coding Agent"
date: "2026-12-27"
summary: "An agent design for code comprehension, planning and programming."
category: AI Agent
tags: ["LLM","Tool Use","Code Generation"]
approved: true
---

Concept only. Implementation status and stack are unconfirmed.

## Approach

Break work into reviewable changes. Read files within the selected scope, propose a plan and ask the user to review the proposed edits.

## Architecture

```mermaid
flowchart LR
 Task --> Context --> Plan --> Diff --> Review
```
