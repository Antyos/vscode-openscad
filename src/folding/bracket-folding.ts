/**-----------------------------------------------------------------------------
 * Bracket Folding
 *
 * Determines folding ranges from matching OpenSCAD delimiters.
 *----------------------------------------------------------------------------*/

import type { BracketPair } from '../parser/bracket-parser';
import { findModuleDeclarations } from '../parser/declaration-parser';
import type { SourceDocument } from '../parser/source-document';
import { TOKEN_KIND } from '../parser/tokenizer';
import type { FoldRange } from './fold-range';

/** Calculate folding ranges for multiline bracket pairs */
export function findBracketFolds(
    document: SourceDocument,
    pairs: readonly BracketPair[]
): FoldRange[] {
    const starts = new Map<BracketPair, number>();
    const ranges = new Map<number, FoldRange>();

    const declarations = findModuleDeclarations(document.tokens, pairs);

    for (const { body, keyword } of declarations) {
        starts.set(body, keyword.start);
    }

    for (const pair of pairs) {
        const start = document.lineAtOffset(
            starts.get(pair) ?? pair.open.start
        );
        const end = document.lineAtOffset(pair.close.start);
        const previous = ranges.get(start);

        if (end > start && (!previous || end > previous.end)) {
            ranges.set(start, { start, end });
        }
    }

    // Identify closing braces followed by an else on the same line
    const elseLines = new Set<number>();

    for (const [index, token] of document.tokens.entries()) {
        if (token.kind !== TOKEN_KIND.IDENTIFIER || token.value !== 'else')
            continue;

        const previous = document.tokens[index - 1];

        if (previous?.value === '}') {
            const line = document.lineAtOffset(token.start);

            if (document.lineAtOffset(previous.start) === line) {
                elseLines.add(line);
            }
        }
    }

    // Preserve lines shared by adjacent folding ranges
    const folds: FoldRange[] = [];

    for (const { start, end } of ranges.values()) {
        const lastLine = ranges.has(end) || elseLines.has(end) ? end - 1 : end;

        if (lastLine > start) {
            folds.push({ start, end: lastLine });
        }
    }

    return folds;
}
