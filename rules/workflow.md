# VS Code Extension Development Workflow

> **Purpose**: Repeatable, research-first, test-driven workflow for VS Code extension development.
> Reference from `CLAUDE.md`.

> **⚠️ CRITICAL: NO FEATURE IS COMPLETE WITHOUT COMPLETING ALL 7 WORKFLOW STAGES (2.1-2.7)**

---

## 0 Key Ideas at a Glance
* **Adaptive Research Depth** – Self-score familiarity with VS Code APIs; if unfamiliar, run a time-boxed spike/PoC first.
* **Loop-Closing Tests** – Follow Test Driven Development. Design tests that verify extension behavior (unit, integration, manual).
* **TDD Iteration** – RED → GREEN → REFACTOR ensures incremental correctness.
* **Persistent Knowledge** – Decisions go into GitHub Issues, docs & rules; future development inherits context.
* **Human Gates** – Stop after research plan & after validation for explicit user approval.

---

## 1 Core Principles
1. **Research before Implementation** – Never code blind, especially with VS Code APIs.
2. **Tests define Success** – Implementation is done only when tests & user checks pass.
3. **Document Once, Reuse Everywhere**.
4. **Ask for Confirmation at Checkpoints**.
5. **Isolate Work with Git Flow**.
6. **Extension-First Design** – Think about user experience and VS Code integration patterns.

---

## 1.1 Workflow Summary
1. **2.1 Session Boot** - Branch & setup session log
2. **2.2 Research + Planning** - Research VS Code APIs, plan, design tests → **STOP - Get User Approval**  
3. **2.3 Test Design and Implementation** - Create loop-closing tests **BEFORE feature implementation**
4. **2.4 Feature Implementation** - TDD iteration (RED → GREEN → REFACTOR)
5. **2.5 Validation** - Test extension, present evidence → **STOP - Get User Approval**
6. **2.6 Documentation & PR** - Create issue, commit, open PR
7. **2.7 Close Session** - Update plan, archive session

---

## 2 Session Lifecycle

### 2.1 Session Boot
```bash
# Pick next task
git checkout main && git pull origin main
# Create feature branch
git checkout -b feature/<extension-feature-slug> && git push -u origin HEAD
# Start session log
echo "# VS Code Extension Development Session" > session.md
```

### 2.2 Research + Planning (Gate 1)
| Step | Action |
|------|--------|
| **Familiarity Check** | Rate confidence with VS Code Extension APIs 1-100. <70 → mark as *unfamiliar*. |
| **If Unfamiliar → Spike/PoC** | Create time-boxed PoC to test VS Code API integration. Record findings. |
| **VS Code API Research** | Check VS Code API documentation for exact version in package.json. |
| **Extension Patterns** | Research existing extensions with similar features for best practices. |
| **Architecture Sketch** | List impacted files, provider patterns, command registrations, configuration. |
| **Test Blueprint** | Design tests for extension functionality (unit tests, manual verification steps). |
| **User Approval** | Present plan + risks + test list; wait for explicit **OK**. |

### 2.3 Test Design and Implementation — Closing the Loop
> *"Tests are the feedback channel for extension development"*

| Target | Test Type | Verification Method | Tooling |
|--------|-----------|-------------------|---------|
| **Provider Logic** | Unit tests | Assert provider behavior → iterate until green | `jest`, `mocha` |
| **Extension Commands** | Integration tests | Command execution verification | VS Code Extension Host |
| **Schema Validation** | Unit tests | JSON validation against schema | `ajv`, schema fixtures |
| **User Experience** | Manual tests | Extension Development Host testing | F5 debugging, test files |

**Extension-Specific Test Guidance:**
- Test providers in isolation with mock VS Code APIs
- Verify command registration and execution
- Test with sample JSON files that match your schema
- Manual testing in Extension Development Host is critical

### 2.4 Implementation — Iterative TDD Loop
```text
RED  → write failing test(s)
GREEN → minimal code to pass current test  
REFACTOR → clean & optimize with tests green
repeat ↻
```

**VS Code Extension Patterns:**
- Register providers in `extension.ts` activate function
- Use dependency injection patterns for services
- Follow VS Code naming conventions for commands
- Test frequently with F5 (Extension Development Host)

### 2.5 Validation (Gate 2)
1. **Run Extension Tests**: `npm test` (if test suite exists)
2. **Manual Extension Testing**:
   - Press F5 to launch Extension Development Host
   - Test all commands and features with real JSON files
   - Verify IntelliSense, validation, and formatting work as expected
3. **Compile Check**: `npm run compile` - ensure no TypeScript errors
4. **Present Evidence**: Screenshots, test results, demo of working features
5. **User Sign-off**: Wait for user approval before proceeding

### 2.6 Documentation & PR
1. **Create GitHub Issue**: Document the feature and its implementation
2. **Update Documentation**: Update README.md and CLAUDE.md if needed
3. **Commit Changes**:
   ```bash
   git add .
   git commit -m "feat: add [feature description] for ERP layout editing"
   git push
   ```
4. **Manual Verification**: Ensure extension can be packaged: `vsce package` (if vsce installed)

### 2.7 Close Session
- Document completed work in session log
- Update CLAUDE.md with any new patterns or learnings
- Test extension one final time
- Archive session notes

---

## 3 Definition of Done (VS Code Extension)
- ✅ Extension compiles without errors (`npm run compile`)
- ✅ Extension loads and activates in Extension Development Host
- ✅ All commands work as expected
- ✅ IntelliSense/validation/formatting functions properly
- ✅ Manual testing approved by user
- ✅ Documentation updated

---

## 4 VS Code Extension Anti-Patterns
| ❌ Avoid | Because |
|---------|---------|
| Coding without testing in Extension Host | VS Code integration issues won't surface |
| Ignoring TypeScript errors | Extension may fail to activate |
| Not testing with real JSON files | Schema validation issues missed |
| Hardcoding file paths or configurations | Reduces extension portability |

---

## 5 Extension Development Commands
```bash
# Development
npm run compile              # Compile TypeScript
npm run watch               # Watch mode compilation  
code .                      # Open in VS Code
# Press F5                  # Launch Extension Development Host

# Testing  
npm test                    # Run unit tests (if configured)
vsce package               # Package extension (requires vsce)

# Debugging
# Use VS Code debugger with Extension Development Host
# Check Output panel for extension logs
```

---

## 6 File Roles (VS Code Extension)
| File/Dir | Purpose |
|----------|---------|
| `CLAUDE.md` | Development guidance, commands, patterns |
| `src/extension.ts` | Main extension entry point |
| `src/providers/` | VS Code providers (completion, hover, diagnostics) |
| `src/commands/` | Extension command implementations |
| `package.json` | Extension manifest and configuration |
| `resources/` | Schemas, snippets, static resources |
| `README.md` | User documentation |

---

## 7 Emergency Protocol
Extension not working → check VS Code Output panel → verify package.json → ask user → do **not** guess.

_Last updated: 2025-01-XX_