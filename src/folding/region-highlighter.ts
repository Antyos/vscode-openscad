/**-----------------------------------------------------------------------------
 * Region Highlighter
 *
 * Provides theme-aware highlighting for OpenSCAD region markers.
 *----------------------------------------------------------------------------*/

import * as vscode from 'vscode';

import { DEFAULT_CONFIG } from 'src/config';
import { VSCodeDocument } from 'src/vscode-document';
import { findRegionMarkers } from './region-parser';

export class RegionHighlighter implements vscode.Disposable {
    private readonly decoration = vscode.window.createTextEditorDecorationType({
        color: new vscode.ThemeColor('openscad.regionForeground'),
    });

    /** Update region highlighting for the supplied editor */
    public update(editor: vscode.TextEditor): void {
        const document = editor.document;

        if (document.languageId !== 'scad') return;

        const config = vscode.workspace.getConfiguration(
            'openscad',
            document.uri
        );

        const enabled = config.get(
            'regions.enabled',
            DEFAULT_CONFIG.regionsEnabled
        );

        if (!enabled) {
            editor.setDecorations(this.decoration, []);
        } else {
            const source = VSCodeDocument.get(document);
            const markers = findRegionMarkers(source);

            const ranges = markers.map(
                (marker) => document.lineAt(marker.line).range
            );

            editor.setDecorations(this.decoration, ranges);
        }
    }

    /** Dispose of registered decorations */
    public dispose(): void {
        this.decoration.dispose();
    }
}

export function registerRegionHighlighting(
    context: vscode.ExtensionContext
): void {
    const highlighter = new RegionHighlighter();

    /** Refresh highlighting for applicable visible editors */
    function refresh(document?: vscode.TextDocument): void {
        for (const editor of vscode.window.visibleTextEditors) {
            if (!document || editor.document === document) {
                highlighter.update(editor);
            }
        }
    }

    context.subscriptions.push(
        highlighter,
        vscode.window.onDidChangeVisibleTextEditors(() => refresh()),
        vscode.workspace.onDidChangeTextDocument((event) => {
            if (event.contentChanges.length > 0) {
                refresh(event.document);
            }
        }),
        vscode.workspace.onDidChangeConfiguration((event) => {
            if (event.affectsConfiguration('openscad.regions.enabled')) {
                refresh();
            }
        })
    );

    // Apply highlighting to existing editors
    refresh();
}
