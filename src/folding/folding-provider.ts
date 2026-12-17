/**-----------------------------------------------------------------------------
 * Folding Provider
 *
 * Provides folding ranges for OpenSCAD documents.
 *----------------------------------------------------------------------------*/

import * as vscode from 'vscode';

import { DEFAULT_CONFIG } from 'src/config';
import { VSCodeDocument } from 'src/vscode-document';
import { FOLD_KIND, type FoldKind } from './fold-range';
import { findFoldingRanges } from './folding-ranges';
import { registerRegionHighlighting } from './region-highlighter';

/** Register folding and region highlighting */
export function registerFolding(context: vscode.ExtensionContext): void {
    registerRegionHighlighting(context);

    const provider = new ScadFoldingProvider();

    context.subscriptions.push(
        provider,
        vscode.languages.registerFoldingRangeProvider('scad', provider),
        vscode.workspace.onDidChangeConfiguration((event) =>
            provider.onDidChangeConfiguration(event)
        )
    );
}

/** Map internal folding kinds to VS Code folding kinds */
const foldingKinds: Record<FoldKind, vscode.FoldingRangeKind | undefined> = {
    [FOLD_KIND.STRUCTURAL]: undefined,
    [FOLD_KIND.COMMENT]: vscode.FoldingRangeKind.Comment,
    [FOLD_KIND.REGION]: vscode.FoldingRangeKind.Region,
};

export class ScadFoldingProvider
    implements vscode.FoldingRangeProvider, vscode.Disposable
{
    private readonly foldingRangesChanged = new vscode.EventEmitter<void>();

    public readonly onDidChangeFoldingRanges = this.foldingRangesChanged.event;

    /** Refresh folding ranges when relevant settings change */
    public onDidChangeConfiguration(
        event: vscode.ConfigurationChangeEvent
    ): void {
        if (event.affectsConfiguration('openscad.regions.enabled')) {
            this.foldingRangesChanged.fire();
        }
    }

    /** Provide folding ranges for the document */
    public provideFoldingRanges(
        document: vscode.TextDocument
    ): vscode.FoldingRange[] {
        const config = vscode.workspace.getConfiguration(
            'openscad',
            document.uri
        );

        const regionsEnabled = config.get(
            'regions.enabled',
            DEFAULT_CONFIG.regionsEnabled
        );

        const source = VSCodeDocument.get(document);

        return findFoldingRanges(source, regionsEnabled).map(
            ({ start, end, kind }) =>
                new vscode.FoldingRange(start, end, foldingKinds[kind])
        );
    }

    /** Dispose of registered resources */
    public dispose(): void {
        this.foldingRangesChanged.dispose();
    }
}
