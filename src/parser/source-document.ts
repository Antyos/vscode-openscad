/**-----------------------------------------------------------------------------
 * Source Document
 *
 * Provides editor-independent access to OpenSCAD source code.
 *----------------------------------------------------------------------------*/

import type { Token } from './tokenizer';

/** Represents a tokenized OpenSCAD source document */
export interface SourceDocument {
    /* Original source text */
    readonly text: string;

    /* Tokens identified within the source */
    readonly tokens: readonly Token[];

    /* Get the zero-based line number at a character offset */
    lineAtOffset(offset: number): number;

    /* Determine whether an offset is the first non-whitespace on its line */
    isFirstNonWhitespace(offset: number): boolean;
}
