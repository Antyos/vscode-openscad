/**-----------------------------------------------------------------------------
 * Tokenizer
 *
 * Identifies individual tokens in OpenSCAD source code.
 *----------------------------------------------------------------------------*/

import type { ObjectValues } from 'src/types';

export const TOKEN_KIND = {
    IDENTIFIER: 'identifier',
    NUMBER: 'number',
    STRING: 'string',
    OPERATOR: 'operator',
    DELIMITER: 'delimiter',
    LINE_COMMENT: 'lineComment',
    BLOCK_COMMENT: 'blockComment',
    INCLUDE_PATH: 'includePath',
    PUNCTUATION: 'punctuation',
} as const;

export type TokenKind = ObjectValues<typeof TOKEN_KIND>;

export interface Token {
    kind: TokenKind;
    value: string;
    start: number;
    end: number;
}

interface TokenPattern {
    kind: TokenKind;
    pattern: RegExp;
}

const tokenPatterns: TokenPattern[] = [
    {
        kind: TOKEN_KIND.LINE_COMMENT,
        pattern: /\/\/[^\n\r]*/y,
    },
    {
        kind: TOKEN_KIND.BLOCK_COMMENT,
        pattern: /\/\*[\S\s]*?(?:\*\/|$)/y,
    },
    {
        kind: TOKEN_KIND.STRING,
        pattern: /"(?:\\[\S\s]|[^"\\])*(?:"|$)/y,
    },
    {
        kind: TOKEN_KIND.NUMBER,
        pattern: /(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?/y,
    },
    {
        kind: TOKEN_KIND.IDENTIFIER,
        pattern: /\$?[A-Z_a-z]\w*/y,
    },
    {
        kind: TOKEN_KIND.OPERATOR,
        pattern: /==|!=|<=|>=|&&|\|\||[!#%*+/:<=>?^-]/y,
    },
    {
        kind: TOKEN_KIND.DELIMITER,
        pattern: /[()[\]{}]/y,
    },
    {
        kind: TOKEN_KIND.PUNCTUATION,
        pattern: /[,.;]/y,
    },
];

const includePath: TokenPattern = {
    kind: TOKEN_KIND.INCLUDE_PATH,
    pattern: /<[^\n\r>]*(?:>|(?=\n|\r|$))/y,
};

/** Patterns available following an include or use keyword */
const importPatterns = [includePath, ...tokenPatterns];

export function tokenize(text: string): Token[] {
    const tokens: Token[] = [];
    let index = 0;
    let expectPath = false;

    while (index < text.length) {
        // Skip whitespace
        if (/\s/.test(text[index])) {
            index++;
        } else {
            const patterns: TokenPattern[] = expectPath
                ? importPatterns
                : tokenPatterns;
            const start = index;

            for (const { kind, pattern } of patterns) {
                pattern.lastIndex = start;
                const match = pattern.exec(text);

                if (match && match[0].length > 0) {
                    const value = match[0];

                    index = pattern.lastIndex;

                    tokens.push({ kind, value, start, end: index });

                    // Preserve path expectations across comments
                    if (
                        kind !== TOKEN_KIND.LINE_COMMENT &&
                        kind !== TOKEN_KIND.BLOCK_COMMENT
                    ) {
                        expectPath =
                            kind === TOKEN_KIND.IDENTIFIER &&
                            (value === 'include' || value === 'use');
                    }

                    break;
                }
            }
            if (index === start) {
                index++;
                expectPath = false;
            }
        }
    }

    return tokens;
}
