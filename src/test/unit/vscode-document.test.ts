/**-----------------------------------------------------------------------------
 * VS Code Document Tests
 *
 * Unit tests for document caching and invalidation.
 *----------------------------------------------------------------------------*/

import * as assert from 'assert';

import { VSCodeDocument } from '../../vscode-document';
import { mockDocument } from '../helpers/mock-document';

suite('VSCode Document Test Suite', () => {
    test('Reuses unchanged documents', () => {
        const mock = mockDocument('cube();');

        const first = VSCodeDocument.get(mock.document);
        const second = VSCodeDocument.get(mock.document);

        assert.strictEqual(first, second);
    });

    test('Avoids redundant document reads', () => {
        const mock = mockDocument('cube();');

        VSCodeDocument.get(mock.document);
        VSCodeDocument.get(mock.document);
        VSCodeDocument.get(mock.document);

        assert.strictEqual(mock.reads, 1);
    });

    test('Invalidates cached documents after edits', () => {
        const mock = mockDocument('cube();');

        const first = VSCodeDocument.get(mock.document);

        mock.edit('sphere();');

        const second = VSCodeDocument.get(mock.document);

        assert.notStrictEqual(first, second);
        assert.strictEqual(mock.reads, 2);
    });

    test('Updates source text and tokens after edits', () => {
        const mock = mockDocument('cube();');

        VSCodeDocument.get(mock.document);

        mock.edit('sphere();');

        const updated = VSCodeDocument.get(mock.document);

        assert.strictEqual(updated.text, 'sphere();');
        assert.strictEqual(updated.tokens[0].value, 'sphere');
    });

    test('Maintains independent document caches', () => {
        const first = mockDocument('cube();');
        const second = mockDocument('cube();');

        const a = VSCodeDocument.get(first.document);
        const b = VSCodeDocument.get(second.document);

        assert.notStrictEqual(a, b);
    });

    test('Caches the updated document after an edit', () => {
        const mock = mockDocument('cube();');

        VSCodeDocument.get(mock.document);

        mock.edit('sphere();');

        const first = VSCodeDocument.get(mock.document);
        const second = VSCodeDocument.get(mock.document);

        assert.strictEqual(first, second);
        assert.strictEqual(mock.reads, 2);
    });
});
