import * as vscode from 'vscode';

export async function generateTemplateCommand(): Promise<void> {
    try {
        // Show quick pick for template types
        const templateTypes = [
            {
                label: '$(file) Form Layout',
                description: 'Create a basic form layout template',
                detail: 'Includes form fields, validation, and submit actions',
                value: 'form'
            },
            {
                label: '$(table) Grid Layout', 
                description: 'Create a data grid layout template',
                detail: 'Includes columns, sorting, and pagination',
                value: 'grid'
            },
            {
                label: '$(credit-card) Card Layout',
                description: 'Create a card-based layout template', 
                detail: 'Includes card header, body, and actions',
                value: 'card'
            },
            {
                label: '$(list-unordered) List Layout',
                description: 'Create a list layout template',
                detail: 'Includes list items and navigation',
                value: 'list'
            },
            {
                label: '$(package) Container Layout',
                description: 'Create a container layout template',
                detail: 'Includes sections and nested components',
                value: 'container'
            },
            {
                label: '$(window) Dialog Layout',
                description: 'Create a dialog/modal layout template',
                detail: 'Includes modal header, content, and actions',
                value: 'dialog'
            }
        ];

        const selected = await vscode.window.showQuickPick(templateTypes, {
            placeHolder: 'Select a layout template type',
            matchOnDescription: true,
            matchOnDetail: true
        });

        if (!selected) {
            return;
        }

        // Get template name from user
        const templateName = await vscode.window.showInputBox({
            prompt: 'Enter a name for the layout',
            placeHolder: 'my-layout',
            validateInput: (value) => {
                if (!value.trim()) {
                    return 'Layout name cannot be empty';
                }
                if (!/^[a-zA-Z][a-zA-Z0-9-_]*$/.test(value)) {
                    return 'Layout name must start with a letter and contain only letters, numbers, hyphens, and underscores';
                }
                return null;
            }
        });

        if (!templateName) {
            return;
        }

        // Generate template content
        const template = generateTemplate(selected.value, templateName);
        
        // Insert template into active editor or create new file
        const editor = vscode.window.activeTextEditor;
        if (editor && (editor.document.languageId === 'json' || editor.document.languageId === 'jsonc')) {
            // Insert into current editor
            const position = editor.selection.active;
            await editor.edit(editBuilder => {
                editBuilder.insert(position, template);
            });
            
            // Format the document
            await vscode.commands.executeCommand('editor.action.formatDocument');
        } else {
            // Create new document
            const newDocument = await vscode.workspace.openTextDocument({
                content: template,
                language: 'json'
            });
            await vscode.window.showTextDocument(newDocument);
        }

        vscode.window.showInformationMessage(`${selected.label} template created successfully!`);
    } catch (error) {
        console.error('Template generation error:', error);
        vscode.window.showErrorMessage('Failed to generate template: ' + (error as Error).message);
    }
}

function generateTemplate(type: string, name: string): string {
    const baseTemplate = {
        id: name.toLowerCase().replace(/[^a-z0-9-_]/g, '-'),
        name: toTitleCase(name),
        type: type,
        version: '1.0.0',
        description: `${toTitleCase(type)} layout for ${name}`,
        metadata: {
            created: new Date().toISOString(),
            author: 'ERP Layout Editor'
        }
    };

    let template: any;

    switch (type) {
        case 'form':
            template = {
                ...baseTemplate,
                properties: {
                    method: 'POST',
                    validation: true,
                    autoSave: false
                },
                fields: [
                    {
                        id: 'field1',
                        name: 'Sample Field',
                        type: 'text',
                        required: true,
                        placeholder: 'Enter value...'
                    }
                ],
                actions: [
                    {
                        id: 'submit',
                        name: 'Submit',
                        type: 'primary',
                        action: 'submit'
                    },
                    {
                        id: 'cancel',
                        name: 'Cancel',
                        type: 'secondary',
                        action: 'cancel'
                    }
                ]
            };
            break;

        case 'grid':
            template = {
                ...baseTemplate,
                properties: {
                    sortable: true,
                    pageable: true,
                    filterable: true,
                    pageSize: 25
                },
                columns: [
                    {
                        id: 'col1',
                        field: 'name',
                        title: 'Name',
                        width: 200,
                        sortable: true
                    },
                    {
                        id: 'col2',
                        field: 'status',
                        title: 'Status',
                        width: 100,
                        type: 'badge'
                    }
                ],
                actions: [
                    {
                        id: 'edit',
                        name: 'Edit',
                        icon: 'edit',
                        action: 'edit-row'
                    },
                    {
                        id: 'delete',
                        name: 'Delete',
                        icon: 'delete',
                        action: 'delete-row',
                        confirmRequired: true
                    }
                ]
            };
            break;

        case 'card':
            template = {
                ...baseTemplate,
                properties: {
                    elevation: 1,
                    bordered: true,
                    hoverable: false
                },
                header: {
                    title: 'Card Title',
                    subtitle: 'Card subtitle',
                    actions: [
                        {
                            id: 'more',
                            icon: 'more',
                            action: 'show-menu'
                        }
                    ]
                },
                body: {
                    content: [
                        {
                            type: 'text',
                            value: 'Card content goes here...'
                        }
                    ]
                },
                footer: {
                    actions: [
                        {
                            id: 'action1',
                            name: 'Action 1',
                            type: 'primary'
                        }
                    ]
                }
            };
            break;

        case 'list':
            template = {
                ...baseTemplate,
                properties: {
                    selectable: true,
                    multiSelect: false,
                    searchable: true
                },
                items: [
                    {
                        id: 'item1',
                        primary: 'List Item 1',
                        secondary: 'Description for item 1',
                        icon: 'folder',
                        actions: [
                            {
                                id: 'view',
                                name: 'View',
                                action: 'view-item'
                            }
                        ]
                    }
                ]
            };
            break;

        case 'container':
            template = {
                ...baseTemplate,
                properties: {
                    layout: 'vertical',
                    spacing: 'medium',
                    padding: 'medium'
                },
                children: [
                    {
                        id: 'section1',
                        name: 'Section 1',
                        type: 'section',
                        properties: {
                            collapsible: true,
                            expanded: true
                        },
                        children: [
                            {
                                id: 'content1',
                                name: 'Content Area',
                                type: 'content',
                                properties: {
                                    text: 'Content goes here...'
                                }
                            }
                        ]
                    }
                ]
            };
            break;

        case 'dialog':
            template = {
                ...baseTemplate,
                properties: {
                    modal: true,
                    closable: true,
                    width: 600,
                    height: 400
                },
                header: {
                    title: 'Dialog Title',
                    closable: true
                },
                body: {
                    content: [
                        {
                            type: 'text',
                            value: 'Dialog content goes here...'
                        }
                    ]
                },
                footer: {
                    actions: [
                        {
                            id: 'ok',
                            name: 'OK',
                            type: 'primary',
                            action: 'confirm'
                        },
                        {
                            id: 'cancel',
                            name: 'Cancel',
                            type: 'secondary',
                            action: 'cancel'
                        }
                    ]
                }
            };
            break;

        default:
            template = baseTemplate;
    }

    return JSON.stringify(template, null, 2);
}

function toTitleCase(str: string): string {
    return str.replace(/\\w\\S*/g, (txt) => {
        return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
    }).replace(/[-_]/g, ' ');
}