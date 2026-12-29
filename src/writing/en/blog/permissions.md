---
title: "Checking permissions before a tool call"
date: "2026-12-27"
summary: "A small default-deny example in TypeScript."
category: Security Engineering
tags: ["TypeScript","Tool Use"]
approved: true
---

## Scope the task

Grant read access only to selected documents. The application owns the policy.

## Minimal example

```ts
function canRead(id: string, granted: ReadonlySet<string>) {
  return granted.has(id)
}
```

## Limits

This checks membership only. Verify identity, operation and current access at execution time.