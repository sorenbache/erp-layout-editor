import * as vscode from 'vscode';
import { parseTree, getNodePath } from 'jsonc-parser';
import { SchemaProvider } from './schemaProvider';

export class DiagnosticsProvider {
    private diagnosticsCollection: vscode.DiagnosticCollection;

    constructor(private schemaProvider: SchemaProvider) {
        this.diagnosticsCollection = vscode.languages.createDiagnosticCollection('erpLayoutEditor');
    }

    public updateDiagnostics(document: vscode.TextDocument): void {
        if (document.languageId !== 'json' && document.languageId !== 'jsonc') {
            return;
        }

        const diagnostics: vscode.Diagnostic[] = [];
        
        try {
            const text = document.getText();
            let jsonContent: any;

            // Parse JSON
            try {
                jsonContent = JSON.parse(text);
            } catch (parseError) {
                // Handle JSON syntax errors
                const diagnostic = this.createSyntaxErrorDiagnostic(parseError as Error, document);
                if (diagnostic) {
                    diagnostics.push(diagnostic);
                }
                this.diagnosticsCollection.set(document.uri, diagnostics);
                return;
            }

            // Schema validation
            const validationResult = this.schemaProvider.validateJson(jsonContent);
            if (!validationResult.valid && validationResult.errors) {
                for (const error of validationResult.errors) {
                    const diagnostic = this.createSchemaErrorDiagnostic(error, document, text);
                    if (diagnostic) {
                        diagnostics.push(diagnostic);
                    }
                }
            }

            // Custom ERP-specific validations
            const customErrors = this.performCustomValidations(jsonContent, document);
            diagnostics.push(...customErrors);

        } catch (error) {
            console.error('Diagnostics error:', error);
        }

        this.diagnosticsCollection.set(document.uri, diagnostics);
    }

    private createSyntaxErrorDiagnostic(error: Error, document: vscode.TextDocument): vscode.Diagnostic | null {
        const errorMessage = error.message;
        let line = 0;
        let character = 0;

        // Try to extract line and character from error message
        const match = errorMessage.match(/at line (\\d+) column (\\d+)/);
        if (match) {
            line = parseInt(match[1], 10) - 1; // VS Code uses 0-based indexing
            character = parseInt(match[2], 10) - 1;
        }

        const range = new vscode.Range(line, character, line, character + 1);
        const diagnostic = new vscode.Diagnostic(
            range,
            `JSON Syntax Error: ${errorMessage}`,
            vscode.DiagnosticSeverity.Error
        );
        diagnostic.source = 'ERP Layout Editor';
        diagnostic.code = 'json-syntax-error';

        return diagnostic;
    }

    private createSchemaErrorDiagnostic(
        error: any,
        document: vscode.TextDocument,
        text: string
    ): vscode.Diagnostic | null {
        try {
            const tree = parseTree(text);
            if (!tree) {
                return null;
            }

            // Convert JSON path to position
            let range: vscode.Range;
            if (error.instancePath) {
                const path = error.instancePath.split('/').filter((p: string) => p);
                const node = this.findNodeByPath(tree, path);
                if (node) {
                    const startPos = document.positionAt(node.offset);
                    const endPos = document.positionAt(node.offset + node.length);
                    range = new vscode.Range(startPos, endPos);
                } else {
                    range = new vscode.Range(0, 0, 0, 1);
                }
            } else {
                range = new vscode.Range(0, 0, 0, 1);
            }

            const message = this.formatSchemaError(error);
            const diagnostic = new vscode.Diagnostic(
                range,
                message,
                vscode.DiagnosticSeverity.Error
            );
            diagnostic.source = 'ERP Layout Editor';
            diagnostic.code = error.keyword;

            return diagnostic;
        } catch (err) {
            console.error('Error creating schema diagnostic:', err);
            return null;
        }
    }

    private findNodeByPath(tree: any, path: string[]): any {
        let current = tree;
        for (const segment of path) {
            if (current.type === 'object' && current.children) {
                const property = current.children.find((child: any) => 
                    child.type === 'property' && 
                    child.children && 
                    child.children[0].value === segment
                );
                if (property && property.children && property.children[1]) {
                    current = property.children[1];
                } else {
                    return null;
                }
            } else if (current.type === 'array' && current.children) {
                const index = parseInt(segment, 10);
                if (index >= 0 && index < current.children.length) {
                    current = current.children[index];
                } else {
                    return null;
                }
            } else {
                return null;
            }
        }
        return current;
    }

    private formatSchemaError(error: any): string {
        switch (error.keyword) {
            case 'required':
                return `Missing required property: ${error.params.missingProperty}`;
            case 'enum':
                return `Value must be one of: ${error.params.allowedValues.join(', ')}`;
            case 'type':
                return `Expected ${error.params.type} but got ${error.data === null ? 'null' : typeof error.data}`;
            case 'additionalProperties':
                return `Additional property not allowed: ${error.params.additionalProperty}`;
            case 'minimum':
                return `Value must be >= ${error.params.limit}`;
            case 'maximum':
                return `Value must be <= ${error.params.limit}`;
            case 'pattern':
                return `Value does not match required pattern: ${error.params.pattern}`;
            default:
                return error.message || 'Schema validation failed';
        }
    }

    private performCustomValidations(jsonContent: any, document: vscode.TextDocument): vscode.Diagnostic[] {
        const diagnostics: vscode.Diagnostic[] = [];

        // Example custom validation: Check for duplicate IDs
        if (this.hasDuplicateIds(jsonContent)) {
            diagnostics.push(new vscode.Diagnostic(
                new vscode.Range(0, 0, 0, 1),
                'Duplicate component IDs detected in layout',
                vscode.DiagnosticSeverity.Warning
            ));
        }

        // Example custom validation: Check for missing names in components
        if (this.hasMissingNames(jsonContent)) {
            diagnostics.push(new vscode.Diagnostic(
                new vscode.Range(0, 0, 0, 1),
                'Some components are missing display names',
                vscode.DiagnosticSeverity.Information
            ));
        }

        return diagnostics;
    }

    private hasDuplicateIds(obj: any, ids = new Set<string>()): boolean {
        if (typeof obj !== 'object' || obj === null) {
            return false;
        }

        if (obj.id) {
            if (ids.has(obj.id)) {
                return true;
            }
            ids.add(obj.id);
        }

        for (const value of Object.values(obj)) {
            if (Array.isArray(value)) {
                for (const item of value) {
                    if (this.hasDuplicateIds(item, ids)) {
                        return true;
                    }
                }
            } else if (this.hasDuplicateIds(value, ids)) {
                return true;
            }
        }

        return false;
    }

    private hasMissingNames(obj: any): boolean {
        if (typeof obj !== 'object' || obj === null) {
            return false;
        }

        if (obj.id && !obj.name) {
            return true;
        }

        for (const value of Object.values(obj)) {
            if (Array.isArray(value)) {
                for (const item of value) {
                    if (this.hasMissingNames(item)) {
                        return true;
                    }
                }
            } else if (this.hasMissingNames(value)) {
                return true;
            }
        }

        return false;
    }

    public dispose(): void {
        this.diagnosticsCollection.dispose();
    }
}