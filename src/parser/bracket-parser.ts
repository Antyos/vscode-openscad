/**-----------------------------------------------------------------------------
 * Bracket Parser
 *
 * Identifies matching pairs of delimiters in OpenSCAD source code.
 *----------------------------------------------------------------------------*/

import { type Token, TOKEN_KIND } from './tokenizer';

const bracketPairs = {
    '(': ')',
    '[': ']',
    '{': '}',
};

export interface BracketPair {
    open: Token;
    close: Token;
}

function isOpeningBracket(value: string): value is keyof typeof bracketPairs {
    return Object.prototype.hasOwnProperty.call(bracketPairs, value);
}

export function findBracketPairs(tokens: readonly Token[]): BracketPair[] {
    const stack: Token[] = [];
    const pairs: BracketPair[] = [];

    for (const token of tokens) {
        if (token.kind === TOKEN_KIND.DELIMITER) {
            if (isOpeningBracket(token.value)) {
                stack.push(token);
            } else {
                const open = stack[stack.length - 1];

                if (
                    open &&
                    isOpeningBracket(open.value) &&
                    bracketPairs[open.value] === token.value
                ) {
                    stack.pop();

                    pairs.push({
                        open,
                        close: token,
                    });
                }
            }
        }
    }

    return pairs;
}
