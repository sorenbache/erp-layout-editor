# ERP Layout Editor VS Code Extension

A VS Code extension for editing JSON layouts in ERP systems with schema validation, IntelliSense, and productivity features.

## Project Overview

This extension helps developers create and maintain JSON layout files for web clients in ERP systems. It provides:

- **Schema Validation**: Real-time validation against ERP layout schemas
- **IntelliSense**: Context-aware auto-completion and suggestions  
- **Custom Commands**: Layout formatting, validation, and template generation
- **Code Snippets**: Pre-built snippets for common layout patterns
- **Diagnostics**: Error detection and custom ERP-specific validations

## Quick Start Commands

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

## File Structure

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

## Development Workflow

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

## Troubleshooting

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

## Extension Dependencies

### Runtime Dependencies
- `vscode` - VS Code extension API
- `ajv` - JSON schema validation  
- `jsonc-parser` - JSON with comments parsing

### Development Dependencies
- `@types/vscode` - TypeScript definitions
- `typescript` - TypeScript compiler

## Contributing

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