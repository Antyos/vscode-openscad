/**-----------------------------------------------------------------------------
 * Declaration Parser
 *
 * Identifies module and function declarations in OpenSCAD source code.
 *----------------------------------------------------------------------------*/

import type { BracketPair } from './bracket-parser';
import { type Token, TOKEN_KIND } from './tokenizer';

/** Represents a module declaration with a bracketed body */
export interface ModuleDeclaration {
    keyword: Token;
    name: Token;
    parameters: BracketPair;
    body: BracketPair;
}

/** Find module declarations with bracketed body */
export function findModuleDeclarations(
    tokens: readonly Token[],
    pairs: readonly BracketPair[]
): ModuleDeclaration[] {
    const declarations: ModuleDeclaration[] = [];

    // Exclude comments from declaration recognition
    const code = tokens.filter(
        (token) =>
            token.kind !== TOKEN_KIND.LINE_COMMENT &&
            token.kind !== TOKEN_KIND.BLOCK_COMMENT
    );

    // Index bracket pairs by their opening token
    const byOpen = new Map(pairs.map((pair) => [pair.open, pair] as const));

    // Index each token's successor
    const after = new Map(
        code.map((tokens, index) => [tokens, code[index + 1]] as const)
    );

    for (const [index, keyword] of code.entries()) {
        if (keyword.value === 'module') {
            const name = code[index + 1];
            const open = code[index + 2];

            if (name?.kind === TOKEN_KIND.IDENTIFIER || open?.value === '(') {
                const parameters = byOpen.get(open);

                if (!parameters) continue;

                const brace = after.get(parameters.close);

                if (brace?.value !== '{') continue;

                const body = byOpen.get(brace);

                if (body) {
                    declarations.push({
                        keyword,
                        name,
                        parameters,
                        body,
                    });
                }
            }
        }
    }

    return declarations;
}
