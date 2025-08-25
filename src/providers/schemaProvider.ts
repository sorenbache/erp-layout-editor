import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import Ajv, { JSONSchemaType } from 'ajv';

export interface LayoutSchema {
    $schema: string;
    type: string;
    properties: Record<string, any>;
    required?: string[];
    definitions?: Record<string, any>;
}

export class SchemaProvider {
    private schema: LayoutSchema | null = null;
    private ajv: Ajv;
    private validate: any = null;

    constructor(private context: vscode.ExtensionContext) {
        this.ajv = new Ajv({ allErrors: true });
        this.loadSchema();
    }

    private async loadSchema(): Promise<void> {
        try {
            // Try to load user-configured schema first
            const config = vscode.workspace.getConfiguration('erpLayoutEditor');
            const userSchemaPath = config.get<string>('schemaPath');

            if (userSchemaPath && fs.existsSync(userSchemaPath)) {
                await this.loadSchemaFromPath(userSchemaPath);
                return;
            }

            // Fall back to default schema
            const defaultSchemaPath = path.join(
                this.context.extensionPath,
                'resources',
                'schemas',
                'layout-schema.json'
            );

            if (fs.existsSync(defaultSchemaPath)) {
                await this.loadSchemaFromPath(defaultSchemaPath);
            } else {
                // Create a basic schema if none exists
                this.createDefaultSchema();
            }
        } catch (error) {
            console.error('Failed to load schema:', error);
            vscode.window.showErrorMessage('Failed to load ERP layout schema');
        }
    }

    private async loadSchemaFromPath(schemaPath: string): Promise<void> {
        try {
            const schemaContent = fs.readFileSync(schemaPath, 'utf-8');
            this.schema = JSON.parse(schemaContent);
            if (this.schema) {
                this.validate = this.ajv.compile(this.schema);
            }
            console.log('Schema loaded successfully from:', schemaPath);
        } catch (error) {
            console.error('Failed to parse schema:', error);
            throw error;
        }
    }

    private createDefaultSchema(): void {
        this.schema = {
            $schema: 'http://json-schema.org/draft-07/schema#',
            type: 'object',
            properties: {
                id: {
                    type: 'string',
                    description: 'Unique identifier for the layout'
                },
                name: {
                    type: 'string',
                    description: 'Display name of the layout'
                },
                type: {
                    type: 'string',
                    enum: ['form', 'grid', 'card', 'list'],
                    description: 'Type of layout component'
                },
                properties: {
                    type: 'object',
                    description: 'Layout-specific properties'
                },
                children: {
                    type: 'array',
                    items: { $ref: '#' },
                    description: 'Child components'
                }
            },
            required: ['id', 'name', 'type']
        };
        if (this.schema) {
            this.validate = this.ajv.compile(this.schema);
        }
    }

    public getSchema(): LayoutSchema | null {
        return this.schema;
    }

    public validateJson(jsonContent: any): { valid: boolean; errors: any[] } {
        if (!this.validate) {
            return { valid: true, errors: [] };
        }

        const valid = this.validate(jsonContent);
        return {
            valid,
            errors: this.validate.errors || []
        };
    }

    public getPropertyInfo(propertyPath: string[]): any {
        if (!this.schema) {
            return null;
        }

        let current = this.schema;
        for (const prop of propertyPath) {
            if (current.properties && current.properties[prop]) {
                current = current.properties[prop];
            } else {
                return null;
            }
        }

        return current;
    }

    public getAvailableProperties(_context?: any): string[] {
        if (!this.schema || !this.schema.properties) {
            return [];
        }

        // For now, return all top-level properties
        // This can be enhanced to be context-aware
        return Object.keys(this.schema.properties);
    }
}