import * as vscode from 'vscode';
import { SchemaProvider } from '../providers/schemaProvider';

// We'll need to get the schema provider instance from the extension context
// For now, we'll create a simple validation function
export async function validateLayoutCommand(): Promise<void> {
    const editor = vscode.window.activeTextEditor;
    if (!editor) {
        vscode.window.showErrorMessage('No active editor found');
        return;
    }

    const document = editor.document;
    if (document.languageId !== 'json' && document.languageId !== 'jsonc') {
        vscode.window.showErrorMessage('Current file is not a JSON file');
        return;
    }

    try {
        const text = document.getText();
        let parsedJson: any;

        // Parse JSON
        try {
            parsedJson = JSON.parse(text);
        } catch (parseError) {
            vscode.window.showErrorMessage('Invalid JSON syntax: ' + (parseError as Error).message);
            return;
        }

        // Perform validation
        const validationResults = await performValidation(parsedJson);
        
        // Show results
        if (validationResults.isValid) {
            vscode.window.showInformationMessage(
                `✅ Layout validation passed! (${validationResults.checks} checks completed)`
            );
        } else {
            const errorCount = validationResults.errors.length;
            const warningCount = validationResults.warnings.length;
            
            let message = `❌ Layout validation failed: ${errorCount} error(s)`;
            if (warningCount > 0) {
                message += `, ${warningCount} warning(s)`;
            }
            
            vscode.window.showErrorMessage(message);
            
            // Show detailed results in output panel
            showValidationResults(validationResults);
        }
    } catch (error) {
        console.error('Validation error:', error);
        vscode.window.showErrorMessage('Validation failed: ' + (error as Error).message);
    }
}

interface ValidationResult {
    isValid: boolean;
    checks: number;
    errors: ValidationIssue[];
    warnings: ValidationIssue[];
}

interface ValidationIssue {
    message: string;
    path?: string;
    code?: string;
    severity: 'error' | 'warning' | 'info';
}

async function performValidation(layout: any): Promise<ValidationResult> {
    const errors: ValidationIssue[] = [];
    const warnings: ValidationIssue[] = [];
    let checks = 0;

    // Basic structure validation
    checks++;
    if (!layout.id) {
        errors.push({
            message: 'Layout must have an id property',
            path: 'root',
            code: 'missing-id',
            severity: 'error'
        });
    }

    checks++;
    if (!layout.name) {
        errors.push({
            message: 'Layout must have a name property',
            path: 'root',
            code: 'missing-name',
            severity: 'error'
        });
    }

    checks++;
    if (!layout.type) {
        errors.push({
            message: 'Layout must have a type property',
            path: 'root',
            code: 'missing-type',
            severity: 'error'
        });
    } else {
        const validTypes = ['form', 'grid', 'card', 'list', 'container', 'dialog'];
        if (!validTypes.includes(layout.type)) {
            warnings.push({
                message: `Layout type '${layout.type}' is not in the standard set: ${validTypes.join(', ')}`,
                path: 'root.type',
                code: 'non-standard-type',
                severity: 'warning'
            });
        }
    }

    // Check for duplicate IDs recursively
    checks++;
    const duplicateIds = findDuplicateIds(layout);
    if (duplicateIds.length > 0) {
        errors.push({
            message: `Duplicate IDs found: ${duplicateIds.join(', ')}`,
            path: 'root',
            code: 'duplicate-ids',
            severity: 'error'
        });
    }

    // Check children structure if present
    if (layout.children) {
        checks++;
        if (!Array.isArray(layout.children)) {
            errors.push({
                message: 'Children property must be an array',
                path: 'root.children',
                code: 'invalid-children-type',
                severity: 'error'
            });
        } else {
            // Validate each child
            layout.children.forEach((child: any, index: number) => {
                checks++;
                if (typeof child !== 'object' || child === null) {
                    errors.push({
                        message: `Child at index ${index} must be an object`,
                        path: `root.children[${index}]`,
                        code: 'invalid-child-type',
                        severity: 'error'
                    });
                }
            });
        }
    }

    // Check for required properties based on type
    if (layout.type) {
        checks++;
        const requiredPropsResult = checkRequiredPropertiesForType(layout);
        errors.push(...requiredPropsResult.errors);
        warnings.push(...requiredPropsResult.warnings);
    }

    // Performance checks
    checks++;
    const depthResult = checkNestingDepth(layout);
    if (depthResult.warnings.length > 0) {
        warnings.push(...depthResult.warnings);
    }

    return {
        isValid: errors.length === 0,
        checks,
        errors,
        warnings
    };
}

function findDuplicateIds(obj: any, ids: Map<string, number> = new Map()): string[] {
    if (typeof obj !== 'object' || obj === null) {
        return [];
    }

    if (obj.id && typeof obj.id === 'string') {
        const count = ids.get(obj.id) || 0;
        ids.set(obj.id, count + 1);
    }

    // Recursively check children
    for (const value of Object.values(obj)) {
        if (Array.isArray(value)) {
            value.forEach(item => findDuplicateIds(item, ids));
        } else if (typeof value === 'object' && value !== null) {
            findDuplicateIds(value, ids);
        }
    }

    // Return IDs that appear more than once
    return Array.from(ids.entries())
        .filter(([_, count]) => count > 1)
        .map(([id, _]) => id);
}

function checkRequiredPropertiesForType(layout: any): { errors: ValidationIssue[]; warnings: ValidationIssue[] } {
    const errors: ValidationIssue[] = [];
    const warnings: ValidationIssue[] = [];

    switch (layout.type) {
        case 'form':
            if (!layout.fields && !layout.children) {
                warnings.push({
                    message: 'Form layouts typically require fields or children',
                    path: 'root',
                    code: 'form-missing-fields',
                    severity: 'warning'
                });
            }
            break;
        
        case 'grid':
            if (!layout.columns) {
                warnings.push({
                    message: 'Grid layouts typically require column definitions',
                    path: 'root',
                    code: 'grid-missing-columns',
                    severity: 'warning'
                });
            }
            break;
        
        case 'card':
            if (!layout.title && !layout.name) {
                warnings.push({
                    message: 'Card layouts should have a title or name for accessibility',
                    path: 'root',
                    code: 'card-missing-title',
                    severity: 'warning'
                });
            }
            break;
    }

    return { errors, warnings };
}

function checkNestingDepth(obj: any, currentDepth: number = 0): { warnings: ValidationIssue[] } {
    const warnings: ValidationIssue[] = [];
    const maxRecommendedDepth = 8;

    if (currentDepth > maxRecommendedDepth) {
        warnings.push({
            message: `Nesting depth of ${currentDepth} exceeds recommended maximum of ${maxRecommendedDepth}`,
            path: `depth-${currentDepth}`,
            code: 'excessive-nesting',
            severity: 'warning'
        });
        return { warnings };
    }

    if (typeof obj === 'object' && obj !== null && obj.children && Array.isArray(obj.children)) {
        obj.children.forEach((child: any) => {
            const childResult = checkNestingDepth(child, currentDepth + 1);
            warnings.push(...childResult.warnings);
        });
    }

    return { warnings };
}

function showValidationResults(results: ValidationResult): void {
    const outputChannel = vscode.window.createOutputChannel('ERP Layout Validation');
    outputChannel.clear();
    
    outputChannel.appendLine('=== ERP Layout Validation Results ===\\n');
    
    if (results.errors.length > 0) {
        outputChannel.appendLine('ERRORS:');
        results.errors.forEach((error, index) => {
            outputChannel.appendLine(`  ${index + 1}. ${error.message}`);
            if (error.path) {
                outputChannel.appendLine(`     Path: ${error.path}`);
            }
            if (error.code) {
                outputChannel.appendLine(`     Code: ${error.code}`);
            }
            outputChannel.appendLine('');
        });
    }
    
    if (results.warnings.length > 0) {
        outputChannel.appendLine('WARNINGS:');
        results.warnings.forEach((warning, index) => {
            outputChannel.appendLine(`  ${index + 1}. ${warning.message}`);
            if (warning.path) {
                outputChannel.appendLine(`     Path: ${warning.path}`);
            }
            if (warning.code) {
                outputChannel.appendLine(`     Code: ${warning.code}`);
            }
            outputChannel.appendLine('');
        });
    }
    
    outputChannel.appendLine(`\\nValidation completed: ${results.checks} checks performed`);
    outputChannel.show();
}