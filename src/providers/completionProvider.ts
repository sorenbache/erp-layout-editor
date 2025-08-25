import * as vscode from 'vscode';
import { parseTree, getLocation, JSONPath } from 'jsonc-parser';
import { SchemaProvider } from './schemaProvider';

export class CompletionProvider implements vscode.CompletionItemProvider {
    constructor(private schemaProvider: SchemaProvider) {}

    provideCompletionItems(
        document: vscode.TextDocument,
        position: vscode.Position,
        token: vscode.CancellationToken,
        context: vscode.CompletionContext
    ): vscode.ProviderResult<vscode.CompletionItem[] | vscode.CompletionList> {
        try {
            const text = document.getText();
            const offset = document.offsetAt(position);
            const tree = parseTree(text);

            if (!tree) {
                return this.getTopLevelCompletions();
            }

            const location = getLocation(text, offset);
            const path = location.path;
            return this.getCompletionsForPath(path, text, offset);
        } catch (error) {
            console.error('Completion provider error:', error);
            return [];
        }
    }

    private getTopLevelCompletions(): vscode.CompletionItem[] {
        const schema = this.schemaProvider.getSchema();
        if (!schema || !schema.properties) {
            return [];
        }

        return Object.keys(schema.properties).map(property => {
            const propInfo = schema.properties[property];
            const item = new vscode.CompletionItem(property, vscode.CompletionItemKind.Property);
            
            item.detail = propInfo.type || 'property';
            item.documentation = new vscode.MarkdownString(propInfo.description || '');
            
            // Add appropriate snippet based on type
            if (propInfo.type === 'string') {
                item.insertText = new vscode.SnippetString(`\"${property}\": \"$1\"`);
            } else if (propInfo.type === 'number') {
                item.insertText = new vscode.SnippetString(`\"${property}\": $1`);
            } else if (propInfo.type === 'boolean') {
                item.insertText = new vscode.SnippetString(`\"${property}\": $1`);
                item.command = {
                    command: 'editor.action.triggerSuggest',
                    title: 'Suggest'
                };
            } else if (propInfo.type === 'object') {
                item.insertText = new vscode.SnippetString(`\"${property}\": {\\n\\t$1\\n}`);
            } else if (propInfo.type === 'array') {
                item.insertText = new vscode.SnippetString(`\"${property}\": [\\n\\t$1\\n]`);
            } else {
                item.insertText = new vscode.SnippetString(`\"${property}\": $1`);
            }

            return item;
        });
    }

    private getCompletionsForPath(path: JSONPath, text: string, offset: number): vscode.CompletionItem[] {
        const schema = this.schemaProvider.getSchema();
        if (!schema) {
            return [];
        }

        // Get the current context from the path
        const propertyInfo = this.schemaProvider.getPropertyInfo(path.map(p => p.toString()));
        
        if (propertyInfo && propertyInfo.enum) {
            // Return enum values as completion items
            return propertyInfo.enum.map((value: any) => {
                const item = new vscode.CompletionItem(value.toString(), vscode.CompletionItemKind.EnumMember);
                item.insertText = `\"${value}\"`;
                return item;
            });
        }

        if (propertyInfo && propertyInfo.type === 'boolean') {
            return [
                new vscode.CompletionItem('true', vscode.CompletionItemKind.Keyword),
                new vscode.CompletionItem('false', vscode.CompletionItemKind.Keyword)
            ];
        }

        // For object contexts, return available properties
        if (propertyInfo && propertyInfo.properties) {
            return Object.keys(propertyInfo.properties).map(property => {
                const propInfo = propertyInfo.properties[property];
                const item = new vscode.CompletionItem(property, vscode.CompletionItemKind.Property);
                item.detail = propInfo.type || 'property';
                item.documentation = new vscode.MarkdownString(propInfo.description || '');
                return item;
            });
        }

        // Default to top-level completions
        return this.getTopLevelCompletions();
    }

    resolveCompletionItem(
        item: vscode.CompletionItem,
        token: vscode.CancellationToken
    ): vscode.ProviderResult<vscode.CompletionItem> {
        return item;
    }
}