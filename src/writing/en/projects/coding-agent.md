---
title: "Code Agent"
date: "2026-12-31"
summary: "A Python coding assistant with a CLI and a web workspace for code search, diff review, regression testing and checkpoint rollback."
category: AI Agent
tags: ["Code Agent","Tool Use","MCP","Regression Testing"]
stack: ["Python","FastAPI","JavaScript","Monaco"]
approved: true
---

When a model says it fixed a bug, what can I check? I built Code Agent around that question. The CLI and web workspace share a Python loop. The model proposes actions, tools return results, and the application tracks verification separately from step completion.

## Following a fix

Suppose a search box crashes on empty input.

1. **Clarify the expected behavior.** Should an empty query return every record or an empty list? If the project leaves this open, the agent can pause and ask. Assume we choose an empty list.
2. **Trace the call.** Use the project index to locate the handler, then inspect its callers and tests in the source. An optional read-only subagent can look for gaps in coverage.
3. **Reproduce the failure.** In regression-first repair mode, review the proposed test and check that its assertion fails on the old implementation. Review the patch before approving it, then check both the targeted test and the full suite.
4. **Review the evidence.** Check which tests ran and which criteria still need manual review. If the change went in the wrong direction, preview the files affected by a checkpoint rollback.

## Inside the workspace

FastAPI manages background jobs. The Monaco editor shows files and changes alongside tool events, approval requests and context usage. Branching a conversation preserves alternative discussions. Both branches still share the project files.

## Reusing a tool

The agent can search existing tools, including those from a configured local MCP service. For recurring computations, it can propose a Python tool and run examples in isolation. Registration requires separate approval after the examples pass. Earlier versions remain available for retesting and rollback.

[Explore the 23 implementation notes in Chinese](../../../notes/code-agent-map/)
