import * as vscode from 'vscode';

export async function run(): Promise<void> {
    const extension = vscode.extensions.getExtension('Antyos.openscad');
    if (!extension) {
        throw new Error('OpenSCAD extension is not available.');
    }

    await extension.activate();

    const commands = await vscode.commands.getCommands(true);
    if (!commands.includes('openscad.cheatsheet')) {
        throw new Error('OpenSCAD cheatsheet command was not registered.');
    }
}
