/**-----------------------------------------------------------------------------
 * Mock Document
 *
 * Simulates a VS Code text document for cache testing.
 *----------------------------------------------------------------------------*/

import type { TextDocument } from 'vscode';

export function mockDocument(text: string) {
    let version = 1;
    let reads = 0;

    const document = {
        get version() {
            return version;
        },

        getText() {
            reads++;
            return text;
        },
    } as TextDocument;

    return {
        document,

        get reads() {
            return reads;
        },

        edit(value: string) {
            text = value;
            version++;
        },
    };
}
