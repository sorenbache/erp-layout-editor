import * as vscode from 'vscode';

export async function formatLayoutCommand(): Promise<void> {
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

        try {
            parsedJson = JSON.parse(text);
        } catch (parseError) {
            vscode.window.showErrorMessage('Invalid JSON syntax. Cannot format.');
            return;
        }

        // Custom formatting for ERP layouts
        const formatted = formatERPLayout(parsedJson);
        
        // Replace the entire document content
        const fullRange = new vscode.Range(
            document.positionAt(0),
            document.positionAt(text.length)
        );

        await editor.edit(editBuilder => {
            editBuilder.replace(fullRange, formatted);
        });

        vscode.window.showInformationMessage('ERP Layout formatted successfully');
    } catch (error) {
        console.error('Format error:', error);
        vscode.window.showErrorMessage('Failed to format layout: ' + (error as Error).message);
    }
}

function formatERPLayout(obj: any, indent: number = 0): string {
    const indentStr = '  '.repeat(indent);
    const nextIndentStr = '  '.repeat(indent + 1);

    if (obj === null) {
        return 'null';
    }

    if (typeof obj !== 'object') {
        return JSON.stringify(obj);
    }

    if (Array.isArray(obj)) {
        if (obj.length === 0) {
            return '[]';
        }

        const items = obj.map(item => 
            nextIndentStr + formatERPLayout(item, indent + 1)
        );

        return '[\\n' + items.join(',\\n') + '\\n' + indentStr + ']';
    }

    // Object formatting with ERP-specific property ordering
    const keys = Object.keys(obj);
    if (keys.length === 0) {
        return '{}';
    }

    // Sort keys with ERP layout priorities
    const sortedKeys = sortERPProperties(keys);
    
    const properties = sortedKeys.map(key => {
        const value = formatERPLayout(obj[key], indent + 1);
        return `${nextIndentStr}\"${key}\": ${value}`;
    });

    return '{\\n' + properties.join(',\\n') + '\\n' + indentStr + '}';
}

function sortERPProperties(keys: string[]): string[] {
    // Define the priority order for ERP layout properties
    const priorityOrder = [
        'id',
        'name', 
        'type',
        'version',
        'description',
        'properties',
        'layout',
        'style',
        'validation',
        'events',
        'children',
        'metadata'
    ];

    const priorityMap = new Map(priorityOrder.map((key, index) => [key, index]));
    
    return keys.sort((a, b) => {
        const aPriority = priorityMap.get(a) ?? 999;
        const bPriority = priorityMap.get(b) ?? 999;
        
        if (aPriority !== bPriority) {
            return aPriority - bPriority;
        }
        
        // Alphabetical order for properties not in priority list
        return a.localeCompare(b);
    });
}