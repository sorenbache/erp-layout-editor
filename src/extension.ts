import * as vscode from 'vscode';
import { SchemaProvider } from './providers/schemaProvider';
import { CompletionProvider } from './providers/completionProvider';
import { HoverProvider } from './providers/hoverProvider';
import { DiagnosticsProvider } from './providers/diagnosticsProvider';
import { formatLayoutCommand } from './commands/formatLayout';
import { validateLayoutCommand } from './commands/validateLayout';
import { generateTemplateCommand } from './commands/templateGenerator';

let diagnosticsProvider: DiagnosticsProvider;

export function activate(context: vscode.ExtensionContext) {
    console.log('ERP Layout Editor extension is now active');

    // Initialize providers
    const schemaProvider = new SchemaProvider(context);
    const completionProvider = new CompletionProvider(schemaProvider);
    const hoverProvider = new HoverProvider(schemaProvider);
    diagnosticsProvider = new DiagnosticsProvider(schemaProvider);

    // Register completion provider
    const completionProviderDisposable = vscode.languages.registerCompletionItemProvider(
        { language: 'json' },
        completionProvider,
        '"', // Trigger completion on quote
        ':'  // Trigger completion on colon
    );

    // Register hover provider
    const hoverProviderDisposable = vscode.languages.registerHoverProvider(
        { language: 'json' },
        hoverProvider
    );

    // Register commands
    const formatLayoutDisposable = vscode.commands.registerCommand(
        'erpLayoutEditor.formatLayout',
        formatLayoutCommand
    );

    const validateLayoutDisposable = vscode.commands.registerCommand(
        'erpLayoutEditor.validateLayout',
        validateLayoutCommand
    );

    const generateTemplateDisposable = vscode.commands.registerCommand(
        'erpLayoutEditor.generateTemplate',
        generateTemplateCommand
    );

    // Register file watchers for validation
    const documentChangeDisposable = vscode.workspace.onDidChangeTextDocument((event) => {
        if (event.document.languageId === 'json' || event.document.languageId === 'jsonc') {
            const config = vscode.workspace.getConfiguration('erpLayoutEditor');
            if (config.get('autoValidate', true)) {
                diagnosticsProvider.updateDiagnostics(event.document);
            }
        }
    });

    const documentSaveDisposable = vscode.workspace.onDidSaveTextDocument((document) => {
        if (document.languageId === 'json' || document.languageId === 'jsonc') {
            const config = vscode.workspace.getConfiguration('erpLayoutEditor');
            if (config.get('formatOnSave', true)) {
                vscode.commands.executeCommand('erpLayoutEditor.formatLayout');
            }
            diagnosticsProvider.updateDiagnostics(document);
        }
    });

    // Add all disposables to context subscriptions
    context.subscriptions.push(
        completionProviderDisposable,
        hoverProviderDisposable,
        formatLayoutDisposable,
        validateLayoutDisposable,
        generateTemplateDisposable,
        documentChangeDisposable,
        documentSaveDisposable
    );

    // Show activation message
    vscode.window.showInformationMessage('ERP Layout Editor is ready!');
}

export function deactivate() {
    console.log('ERP Layout Editor extension is deactivated');
}