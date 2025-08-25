import * as vscode from 'vscode';
import { getLocation, parseTree, JSONPath } from 'jsonc-parser';
import { SchemaProvider } from './schemaProvider';

export class HoverProvider implements vscode.HoverProvider {
    constructor(private schemaProvider: SchemaProvider) {}

    provideHover(
        document: vscode.TextDocument,
        position: vscode.Position,
        token: vscode.CancellationToken
    ): vscode.ProviderResult<vscode.Hover> {
        try {
            const text = document.getText();
            const offset = document.offsetAt(position);
            const tree = parseTree(text);

            if (!tree) {
                return null;
            }

            const location = getLocation(text, offset);
            const path = location.path;
            if (!path || path.length === 0) {
                return null;
            }

            const propertyName = path[path.length - 1].toString();
            const parentPath = path.slice(0, -1).map(p => p.toString());
            
            return this.createHoverInfo(propertyName, parentPath);
        } catch (error) {
            console.error('Hover provider error:', error);
            return null;
        }
    }

    private createHoverInfo(propertyName: string, parentPath: string[]): vscode.Hover | null {
        const schema = this.schemaProvider.getSchema();
        if (!schema) {
            return null;
        }

        // Navigate to the property schema
        let current: any = schema;
        for (const segment of parentPath) {
            if (current.properties && current.properties[segment]) {
                current = current.properties[segment];
            } else {
                return null;
            }
        }

        if (!current.properties || !current.properties[propertyName]) {
            return null;
        }

        const propInfo = current.properties[propertyName];
        const contents = this.formatPropertyInfo(propertyName, propInfo);
        
        return new vscode.Hover(contents);
    }

    private formatPropertyInfo(propertyName: string, propInfo: any): vscode.MarkdownString {
        const markdown = new vscode.MarkdownString();
        markdown.isTrusted = true;

        // Property name and type
        let header = `**${propertyName}**`;
        if (propInfo.type) {
            header += ` _(${propInfo.type})_`;
        }
        markdown.appendMarkdown(header + '\\n\\n');

        // Description
        if (propInfo.description) {
            markdown.appendMarkdown(propInfo.description + '\\n\\n');
        }

        // Additional information
        const details = [];

        if (propInfo.enum) {
            details.push(`**Allowed values:** ${propInfo.enum.map((v: any) => `\`${v}\``).join(', ')}`);
        }

        if (propInfo.default !== undefined) {
            details.push(`**Default:** \`${propInfo.default}\``);
        }

        if (propInfo.examples && propInfo.examples.length > 0) {
            details.push(`**Example:** \`${propInfo.examples[0]}\``);
        }

        if (propInfo.minimum !== undefined) {
            details.push(`**Minimum:** ${propInfo.minimum}`);
        }

        if (propInfo.maximum !== undefined) {
            details.push(`**Maximum:** ${propInfo.maximum}`);
        }

        if (propInfo.pattern) {
            details.push(`**Pattern:** \`${propInfo.pattern}\``);
        }

        if (details.length > 0) {
            markdown.appendMarkdown(details.join('\\n\\n'));
        }

        // Schema reference
        if (propInfo.$ref) {
            markdown.appendMarkdown(`\\n\\n**Reference:** \`${propInfo.$ref}\``);
        }

        return markdown;
    }
}