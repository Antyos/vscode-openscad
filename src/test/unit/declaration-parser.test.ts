/**-----------------------------------------------------------------------------
 * Declaration Parser Tests
 *
 * Unit tests for identifying OpenSCAD declarations.
 *----------------------------------------------------------------------------*/

import * as assert from 'assert';

import { findBracketPairs } from '../../parser/bracket-parser';
import { findModuleDeclarations } from '../../parser/declaration-parser';
import { tokenize } from '../../parser/tokenizer';

/** Parse module declarations into comparable source fragments */
function parseModules(source: string) {
    const tokens = tokenize(source);
    const pairs = findBracketPairs(tokens);
    const declarations = findModuleDeclarations(tokens, pairs);

    return declarations.map(({ keyword, name, parameters, body }) => ({
        keyword: keyword.value,
        name: name.value,
        parameters: source.slice(parameters.open.start, parameters.close.end),
        body: source.slice(body.open.start, body.close.end),
    }));
}

suite('Declaration Parser Test Suite', () => {
    suite('Module declarations', () => {
        test('Recognizes a smple module declaration', () => {
            const source = 'module Wall() { cube(10); }';

            assert.deepStrictEqual(parseModules(source), [
                {
                    keyword: 'module',
                    name: 'Wall',
                    parameters: '()',
                    body: '{ cube(10); }',
                },
            ]);
        });

        test('Recognizes nested module declarations', () => {
            const source = 'module Outer() { module Inner() {} }';

            assert.deepStrictEqual(parseModules(source), [
                {
                    keyword: 'module',
                    name: 'Outer',
                    parameters: '()',
                    body: '{ module Inner() {} }',
                },
                {
                    keyword: 'module',
                    name: 'Inner',
                    parameters: '()',
                    body: '{}',
                },
            ]);
        });

        test('Handles nested function calls in default parameters', () => {
            const source = 'module Wall(w = max(5, abs(-10))) { cube(w); }';

            assert.deepStrictEqual(parseModules(source), [
                {
                    keyword: 'module',
                    name: 'Wall',
                    parameters: '(w = max(5, abs(-10)))',
                    body: '{ cube(w); }',
                },
            ]);
        });

        test('Ignores comments between declaration components', () => {
            const source = 'module /* a */ Wall() // b\n{}';

            assert.deepStrictEqual(parseModules(source), [
                {
                    keyword: 'module',
                    name: 'Wall',
                    parameters: '()',
                    body: '{}',
                },
            ]);
        });
    });

    suite('Excluded declarations', () => {
        const cases = [
            {
                description: 'Missing module body',
                source: 'module Wall()',
            },
            {
                description: 'Unterminated module body',
                source: 'module Wall() {',
            },
            {
                description: 'Missing module name',
                source: 'module () {}',
            },
            {
                description: 'Module without braces',
                source: 'module Wall() cube(10);',
            },
            {
                description: 'Commented module declaration',
                source: '// module Face() {}',
            },
        ];

        for (const { description, source } of cases) {
            test(description, () => {
                assert.deepStrictEqual(parseModules(source), []);
            });
        }
    });
});
