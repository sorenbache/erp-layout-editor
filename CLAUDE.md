# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with the ERP Layout Editor VS Code extension.

## CRITICAL: Development Workflow

**MUST FOLLOW**: @rules/workflow.md

This project follows the VS Code Extension Development Workflow for autonomous coding sessions. All development work must adhere to the research-first, test-driven approach outlined in the workflow document.

### Workflow Reminder
**⚠️ CRITICAL: NO FEATURE/ISSUE IS COMPLETE WITHOUT ALL 7 WORKFLOW STAGES (2.1-2.7)**

**Quick Summary:**
1. Session Boot → 2. Research + Planning (**STOP - Get User Approval**) → 3. Test Design & Implementation (**STOP - never start implementation before tests are created**) → 4. Implementation → 5. Validation (**STOP - Get User Approval**) → 6. Documentation & PR → 7. Close Session

## Project Overview

ERP Layout Editor is a **production-ready** VS Code extension for editing JSON layouts in ERP systems with sophisticated development features:
- **Schema Validation**: Real-time JSON schema validation with AJV
- **IntelliSense**: Context-aware auto-completion and suggestions
- **Custom Commands**: Layout formatting, validation, and template generation
- **Code Snippets**: Pre-built snippets for common ERP layout patterns
- **Diagnostics**: Advanced error detection and custom validations

## ✅ Implemented Features

**Production-Ready Components:**
- ✅ **Schema Integration**: JSON Schema validation with AJV, auto-detection, hover documentation
- ✅ **IntelliSense**: Context-aware completion with enum support and property suggestions
- ✅ **Custom Commands**: Format Layout (Ctrl+Shift+F), Validate Layout, Generate Templates
- ✅ **Code Snippets**: 12 pre-built snippets for forms, grids, cards, and common patterns
- ✅ **Diagnostics**: Real-time validation with custom ERP-specific rules
- ✅ **Template System**: Interactive template generation for 6 layout types
- ✅ **Build System**: TypeScript compilation with strict type checking
- ✅ **Development Tools**: VS Code debug configuration and task automation

**Pending Implementation:**
- 📋 **Unit Test Suite**: Jest/Mocha test framework for provider testing
- 📋 **Extension Packaging**: VSIX packaging and marketplace preparation
- 📋 **Advanced Validation**: Custom rule engine for complex ERP validations
- 📋 **Visual Layout Preview**: Tree view or visual representation of layout structure

## 🌐 Universal Rules (Extension Development)

### Security & Configuration
- **NEVER COMMIT REAL API KEYS**: All configuration uses placeholder format
- **Environment Safety**: No hardcoded paths or sensitive data in extension
- **Input Validation**: Validate all JSON input with safe fallbacks
- **Error Handling**: Never expose internal error details to users
- **Schema Safety**: Validate schema files before loading

### Extension Development Rules
- **TypeScript Strict Mode**: All functions need return type hints (including `-> void`)
- **Provider Pattern**: Use VS Code provider interfaces consistently
- **Async/Await**: Use async patterns for file operations and validation
- **Error Boundaries**: Wrap provider methods in try-catch blocks
- **Resource Management**: Dispose of resources properly in deactivate()
- **Command Registration**: All commands must be registered in package.json and extension.ts

### Testing Philosophy
- Follow TDD: write tests BEFORE implementation
- Test provider behavior, not implementation details
- Manual testing in Extension Development Host is critical
- Unit tests for business logic, integration tests for VS Code API

## 🚀 Quick Start Commands

### Development
- `npm install` - Install dependencies
- `npm run compile` - Compile TypeScript
- `npm run watch` - Watch mode for development
- `code .` - Open in VS Code and press F5 to run extension

### Extension Commands
- `Ctrl+Shift+F` (Cmd+Shift+F on Mac) - Format ERP Layout
- `Ctrl+Shift+P` → "Validate ERP Layout" - Run layout validation
- `Ctrl+Shift+P` → "Generate Layout Template" - Create new layout templates

### Code Snippets
Type these prefixes in JSON files and press Tab:
- `erp-layout` - Basic layout structure
- `erp-form` - Form layout with fields
- `erp-grid` - Data grid with columns
- `erp-card` - Card layout
- `erp-list` - List layout
- `erp-field` - Form field
- `erp-action` - Action button
- `erp-validation` - Validation rules
- `erp-style` - Style properties

## 🏗️ Extension Architecture

### VS Code Integration Patterns
- **Activation Events**: Auto-activate on JSON/JSONC files
- **Provider Registration**: Completion, Hover, Diagnostics providers
- **Command System**: Extensible command architecture with keybindings
- **Configuration**: Extension settings with live reload support
- **Resource Management**: Schema and snippet loading with caching

### Key Implementation Patterns
- **Schema Provider**: Centralized schema management with AJV validation
- **Provider Chain**: Completion → Hover → Diagnostics for comprehensive support
- **Command Pattern**: Isolated command implementations with error handling
- **Template System**: Dynamic template generation with user input
- **Diagnostic Collection**: Real-time error reporting with VS Code integration

## 📁 File Structure

```
erp-layout-editor/
├── src/
│   ├── extension.ts              # Main extension entry point
│   ├── providers/
│   │   ├── schemaProvider.ts     # JSON schema management
│   │   ├── completionProvider.ts # IntelliSense functionality  
│   │   ├── hoverProvider.ts      # Hover documentation
│   │   └── diagnosticsProvider.ts # Validation and diagnostics
│   └── commands/
│       ├── formatLayout.ts       # Layout formatting
│       ├── validateLayout.ts     # Validation commands
│       └── templateGenerator.ts  # Template generation
├── resources/
│   ├── schemas/
│   │   └── layout-schema.json    # Default ERP layout schema
│   └── snippets/
│       └── layout-snippets.json  # Code snippets
├── package.json                  # Extension manifest
├── tsconfig.json                 # TypeScript configuration
└── ARCHITECTURE.md              # Detailed architecture documentation
```

## Configuration

### Extension Settings

```json
{
  "erpLayoutEditor.schemaPath": "",
  "erpLayoutEditor.autoValidate": true,
  "erpLayoutEditor.formatOnSave": true,  
  "erpLayoutEditor.snippetsEnabled": true
}
```

### Schema Configuration
- Place custom schema at path specified in `erpLayoutEditor.schemaPath`
- Default schema supports common ERP layout patterns
- Schema enables IntelliSense, validation, and hover documentation

## Layout Schema Structure

### Basic Layout
```json
{
  "id": "layout-id",
  "name": "Layout Name", 
  "type": "form|grid|card|list|container|dialog",
  "version": "1.0.0",
  "description": "Layout description",
  "properties": { /* layout-specific props */ },
  "children": [ /* child components */ ]
}
```

### Form Layouts
```json
{
  "type": "form",
  "fields": [
    {
      "id": "field-id",
      "name": "Field Label",
      "type": "text|email|number|select|textarea",
      "required": true,
      "placeholder": "Enter value..."
    }
  ],
  "actions": [
    {
      "id": "submit",
      "name": "Submit", 
      "type": "primary",
      "action": "submit"
    }
  ]
}
```

### Grid Layouts  
```json
{
  "type": "grid",
  "properties": {
    "sortable": true,
    "pageable": true,
    "pageSize": 25
  },
  "columns": [
    {
      "id": "col-id",
      "field": "data-field",
      "title": "Column Header",
      "width": 150,
      "type": "text|number|date|badge"
    }
  ]
}
```

## ⚙️ TypeScript Extension Specific

### Project Structure
```
rules/
└── workflow.md        # VS Code extension development workflow
```

### Critical TypeScript Rules
- **Type Safety**: ALL functions need return type hints (`-> void` for no return)
- **VS Code APIs**: Import exact VS Code API version from package.json
- **Provider Implementation**: Implement VS Code provider interfaces correctly
- **Resource Disposal**: Use context.subscriptions for proper cleanup
- **Error Handling**: Catch specific VS Code exceptions, log appropriately
- **Async Patterns**: Use async/await consistently for file operations

### Extension Patterns
- **Provider Registration**: Register in activate() function with proper disposal
- **Command Registration**: Use vscode.commands.registerCommand with context
- **Configuration Access**: Use vscode.workspace.getConfiguration for settings
- **File Watching**: Use vscode.workspace.onDidChangeTextDocument for live updates
- **Diagnostics**: Use vscode.languages.createDiagnosticCollection
- **Status Updates**: Show user feedback with vscode.window.showInformationMessage

### Extension Testing
- **Extension Host Testing**: Primary testing method via F5 debug launch
- **Provider Testing**: Unit tests for provider logic with mock VS Code APIs
- **Schema Testing**: Validate against real JSON files matching target schemas
- **Command Testing**: Manual verification of all registered commands

## 🔧 Development Workflow

## ✅ Quality Checklist

### Extension Development
- [ ] TypeScript compiles without errors (`npm run compile`)
- [ ] Extension activates in Extension Development Host (F5)
- [ ] All commands registered and functional
- [ ] IntelliSense provides contextual completions
- [ ] Schema validation works with test JSON files
- [ ] Error messages are user-friendly
- [ ] No hardcoded configuration values
- [ ] Resources properly disposed in deactivate()

### Code Quality
- [ ] All functions have return type annotations
- [ ] Async operations use async/await consistently
- [ ] Error handling with specific exception types
- [ ] No unused imports or variables
- [ ] Consistent naming conventions
- [ ] Provider implementations follow VS Code patterns

## 🔧 Common Development Tasks

**⚠️ For ALL tasks below, follow @rules/workflow.md - research first, design tests, get approval!**

### Adding New Features
1. **Provider Changes**: Modify providers in `src/providers/`
2. **Commands**: Add new commands in `src/commands/` 
3. **Schema Updates**: Update `resources/schemas/layout-schema.json`
4. **Snippets**: Add to `resources/snippets/layout-snippets.json`
5. **Package Manifest**: Register in `package.json` contributes section

### Testing
- Use F5 in VS Code to launch Extension Development Host
- Open JSON files with `.layout.json` extension for automatic activation
- Test IntelliSense, validation, formatting, and commands
- Check Output panel for extension logs

### Building
- `npm run compile` - Compile TypeScript to `dist/`
- Extension loads from `dist/extension.js`
- Resources are included automatically

## Common Tasks

### Adding a New Layout Type
1. Update schema enum in `resources/schemas/layout-schema.json`
2. Add validation logic in `src/providers/diagnosticsProvider.ts`
3. Create template in `src/commands/templateGenerator.ts`
4. Add snippets in `resources/snippets/layout-snippets.json`

### Custom Schema Support
1. Set `erpLayoutEditor.schemaPath` to custom schema file
2. Schema must be valid JSON Schema draft-07
3. Extension will auto-reload schema changes
4. Use `$ref` for reusable component definitions

### Adding Validation Rules
1. Schema validation happens automatically via AJV
2. Custom validation in `DiagnosticsProvider.performCustomValidations()`
3. Add diagnostic messages with severity levels
4. Use VS Code diagnostic collection for error display

## 🎯 Performance & Quality Requirements

- **<100ms IntelliSense response** for schema-based completions
- **Real-time validation** without blocking UI thread
- **Memory efficient** schema caching and validation
- **Fast startup** - lazy load schemas and resources
- **Error recovery** - handle malformed JSON gracefully
- **Test coverage** - manual testing in Extension Development Host

## ⚡ Extension Development Commands

### Development Setup
```bash
# Install dependencies
npm install

# Compile TypeScript
npm run compile

# Watch mode for development
npm run watch

# Open in VS Code and press F5 to run extension
code .
```

### Extension Testing
```bash
# Launch Extension Development Host
# Press F5 in VS Code (uses .vscode/launch.json)

# Manual testing steps:
# 1. Create .json or .layout.json file
# 2. Test IntelliSense with Ctrl+Space
# 3. Test formatting with Ctrl+Shift+F
# 4. Test validation command via Command Palette
# 5. Test snippet completion (type 'erp-' + Tab)
```

### Extension Packaging
```bash
# Install VS Code Extension Manager (if needed)
npm install -g @vscode/vsce

# Package extension
vsce package

# Install locally for testing
code --install-extension erp-layout-editor-0.1.0.vsix
```

## 🔧 Troubleshooting

### IntelliSense Not Working
- Check schema file is valid JSON
- Verify `erpLayoutEditor.schemaPath` setting
- Ensure JSON file has correct language mode
- Check Output panel for schema loading errors

### Validation Issues  
- Enable auto-validation: `erpLayoutEditor.autoValidate: true`
- Check Problems panel for diagnostic messages
- Verify JSON syntax is valid
- Review custom validation rules

### Command Not Available
- Check package.json contributes.commands registration
- Verify activation events include file types
- Use Command Palette (Ctrl+Shift+P) to find commands
- Check extension is activated (look for "ERP Layout Editor is ready!")

### Extension Development Issues
- **Extension not activating**: Check `activationEvents` in package.json
- **Commands not working**: Verify registration in both package.json and extension.ts
- **IntelliSense not appearing**: Check provider registration and file language mode
- **Schema not loading**: Verify schema file path and JSON validity
- **TypeScript errors**: Run `npm run compile` and fix all compilation errors

### VS Code Integration Issues
- **Provider not triggering**: Check document language ID and activation events
- **Diagnostics not updating**: Verify document change event handlers
- **Commands not in palette**: Check package.json contributes.commands section
- **Settings not working**: Verify configuration schema in package.json

## 📦 Extension Dependencies

### Runtime Dependencies
- `vscode` - VS Code extension API
- `ajv` - JSON schema validation  
- `jsonc-parser` - JSON with comments parsing

### Development Dependencies
- `@types/vscode` - TypeScript definitions
- `typescript` - TypeScript compiler

## 📊 Definition of Done (Extension)

- ✅ Extension compiles without TypeScript errors
- ✅ Extension activates successfully in Extension Development Host
- ✅ All registered commands execute without errors
- ✅ IntelliSense provides accurate, context-aware completions
- ✅ Schema validation works with real ERP layout JSON files
- ✅ Custom formatting produces expected output
- ✅ Template generation creates valid, usable layouts
- ✅ Error messages are clear and actionable
- ✅ Manual testing approved by user
- ✅ Documentation updated with new features

## 🔄 Git Flow Reference
```text
main ── production extension releases
  ╰─ develop ── integration branch  
       ╰─ feature/<extension-feature>  ← you are here
```

## 📋 File Roles
| File/Dir | Purpose |
|----------|----------|
| `CLAUDE.md` | Development guidance, commands, extension patterns |
| `rules/workflow.md` | Extension development workflow (≤ 500 lines) |
| `src/extension.ts` | Extension entry point and provider registration |
| `src/providers/` | VS Code provider implementations |
| `src/commands/` | Extension command handlers |
| `package.json` | Extension manifest, commands, configuration |
| `resources/` | Schemas, snippets, static assets |
| `README.md` | User documentation and feature guide |

## 🚨 Emergency Protocol
Extension not working → check VS Code Output panel → verify package.json → research VS Code API docs → ask user → do **not** guess.

## 🎁 Contributing

### Code Style
- Use TypeScript strict mode
- Follow VS Code extension patterns
- Add JSDoc comments for public APIs
- Use async/await for asynchronous operations

### Error Handling
- Wrap provider methods in try-catch
- Show user-friendly error messages
- Log detailed errors to console
- Handle schema loading failures gracefully

### Performance
- Use lazy loading for schemas
- Cache validation results when possible
- Debounce validation on text changes
- Optimize for large JSON files

## Publishing

### Preparation
1. Update version in package.json
2. Test all functionality thoroughly  
3. Update README and CHANGELOG
4. Ensure no sensitive data in codebase

### Package
- `vsce package` - Create .vsix file
- `vsce publish` - Publish to marketplace
- Tag git release with version number

## Resources

- [VS Code Extension API](https://code.visualstudio.com/api)
- [JSON Schema Specification](https://json-schema.org/)
- [AJV JSON Schema Validator](https://ajv.js.org/)
- [VS Code Extension Guidelines](https://code.visualstudio.com/api/references/extension-guidelines)