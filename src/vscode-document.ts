/**-----------------------------------------------------------------------------
 * VS Code Document
 *
 * Provides a SourceDocument implementation for VS Code text documents.
 *----------------------------------------------------------------------------*/

import type * as vscode from 'vscode';

import type { SourceDocument } from './parser/source-document';
import { type Token, tokenize } from './parser/tokenizer';

export class VSCodeDocument implements SourceDocument {
    private static readonly cache = new WeakMap<
        vscode.TextDocument,
        VSCodeDocument
    >();

    private readonly version: number;

    public readonly text: string;
    public readonly tokens: readonly Token[];

    private constructor(private readonly document: vscode.TextDocument) {
        this.version = document.version;
        this.text = document.getText();
        this.tokens = tokenize(this.text);
    }

    public static get(document: vscode.TextDocument): VSCodeDocument {
        const cached = this.cache.get(document);

        if (cached && cached.version === document.version) {
            return cached;
        }

        const source = new VSCodeDocument(document);

        this.cache.set(document, source);

        return source;
    }

    public lineAtOffset(offset: number): number {
        return this.document.positionAt(offset).line;
    }

    public isFirstNonWhitespace(offset: number): boolean {
        const position = this.document.positionAt(offset);
        const line = this.document.lineAt(position.line);

        return position.character === line.firstNonWhitespaceCharacterIndex;
    }
}
