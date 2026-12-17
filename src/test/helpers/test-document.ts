/**-----------------------------------------------------------------------------
 * Test Document
 *
 * Provides a SourceDocument implementation for unit tests.
 *----------------------------------------------------------------------------*/

import type { SourceDocument } from '../../parser/source-document';
import { type Token, tokenize } from '../../parser/tokenizer';

export class TestDocument implements SourceDocument {
    public readonly tokens: readonly Token[];

    public constructor(public readonly text: string) {
        this.tokens = tokenize(text);
    }

    private linesAtOffset(offset: number): string[] {
        const insideCRLF =
            this.text[offset - 1] === '\r' && this.text[offset] === '\n';

        const end = insideCRLF ? offset - 1 : offset;

        return this.text.slice(0, end).split(/\r\n|\r|\n/);
    }

    public lineAtOffset(offset: number): number {
        return this.linesAtOffset(offset).length - 1;
    }

    public isFirstNonWhitespace(offset: number): boolean {
        const preceding = this.linesAtOffset(offset).pop() ?? '';

        return /^\s*$/.test(preceding) && /\S/.test(this.text.charAt(offset));
    }
}
