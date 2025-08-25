# ERP Layout Editor

A VS Code extension that enhances JSON editing for ERP system layouts with schema validation, IntelliSense, and productivity features.

## Features

### 🔍 **Schema-Aware Editing**
- Real-time JSON schema validation
- Context-aware auto-completion and IntelliSense
- Hover documentation for layout properties
- Error detection with helpful suggestions

### 🎨 **Layout-Specific Commands**
- **Format ERP Layout** (`Ctrl+Shift+F`): Smart formatting with property ordering
- **Validate Layout**: Comprehensive validation with detailed error reporting  
- **Generate Template**: Create boilerplate for common layout types

### 📝 **Code Snippets**
Pre-built snippets for common patterns:
- `erp-layout` - Basic layout structure
- `erp-form` - Form with fields and actions
- `erp-grid` - Data grid with columns
- `erp-card` - Card layout components
- `erp-field` - Form field definitions

### ⚡ **Productivity Features**
- Auto-validation on file changes
- Format on save option
- Custom ERP-specific validations
- Duplicate ID detection
- Nested component validation

## Getting Started

1. **Install** the extension from VS Code Marketplace
2. **Open** any `.json` file or create a `.layout.json` file
3. **Start typing** - IntelliSense will guide you with schema-aware suggestions
4. **Use snippets** - Type `erp-` and see available templates
5. **Format layouts** - Press `Ctrl+Shift+F` to format with ERP-specific rules

## Commands

| Command | Shortcut | Description |
|---------|----------|-------------|
| Format ERP Layout | `Ctrl+Shift+F` | Format JSON with ERP layout property ordering |
| Validate ERP Layout | Command Palette | Run comprehensive layout validation |
| Generate Layout Template | Command Palette | Create new layout from templates |

## Configuration

Configure the extension through VS Code settings:

```json
{
  "erpLayoutEditor.schemaPath": "", 
  "erpLayoutEditor.autoValidate": true,
  "erpLayoutEditor.formatOnSave": true,
  "erpLayoutEditor.snippetsEnabled": true
}
```

### Custom Schema Support

To use your own ERP layout schema:

1. Set `erpLayoutEditor.schemaPath` to your schema file path
2. Schema must be valid JSON Schema (draft-07)
3. Extension will auto-reload on schema changes

## Layout Types Supported

- **Forms** - Input forms with fields, validation, and actions
- **Grids** - Data tables with columns, sorting, and pagination
- **Cards** - Card-based layouts with headers and content
- **Lists** - List components with items and navigation
- **Containers** - Layout containers with child components
- **Dialogs** - Modal dialogs with header, body, and actions

## Example Layout

```json
{
  "id": "user-profile-form",
  "name": "User Profile Form",
  "type": "form",
  "version": "1.0.0",
  "properties": {
    "method": "POST",
    "validation": true
  },
  "fields": [
    {
      "id": "firstName",
      "name": "First Name",
      "type": "text",
      "required": true,
      "placeholder": "Enter first name..."
    }
  ],
  "actions": [
    {
      "id": "submit",
      "name": "Save Profile",
      "type": "primary",
      "action": "submit"
    }
  ]
}
```

## Requirements

- VS Code 1.74.0 or higher
- JSON/JSONC language support

## Known Issues

- Large JSON files (>1MB) may experience slower IntelliSense
- Custom schemas with complex $ref chains may need simplification

## Release Notes

### 0.1.0
- Initial release
- Schema validation and IntelliSense
- Layout formatting and templates
- Code snippets for common patterns

## Contributing

Found a bug or have a feature request? Please open an issue on our GitHub repository.

## License

MIT License - see LICENSE file for details.

---

**Enjoy productive ERP layout editing!** 🚀