/**-----------------------------------------------------------------------------
 * Export File Extensions
 *
 * Contains types and objects relating to exportable file types
 *----------------------------------------------------------------------------*/

import type { OpenscadExecutable } from 'src/preview/openscad-exe';

const InitialExportFileExtensionList = ['stl', 'off'] as const;

const RemainingCommonExportFileExtensionList = [
    '3mf',
    'csg',
    'dxf',
    'svg',
    'png',
    'pdf',
    'echo',
    'ast',
    'term',
    'nef3',
    'nefdbg',
] as const;

const ExportFileExtensionList_2021_01 = [
    ...InitialExportFileExtensionList,
    'amf',
    ...RemainingCommonExportFileExtensionList,
] as const;

const ExportFileExtensionList_2026_11 = [
    ...InitialExportFileExtensionList,
    ...RemainingCommonExportFileExtensionList,
    'obj',
    'wrl',
    'pov',
    'param',
] as const;

/** List of every file extension supported by any OpenSCAD version */
export const ExportFileExtensionList = [
    ...InitialExportFileExtensionList,
    'amf',
    ...RemainingCommonExportFileExtensionList,
    'obj',
    'wrl',
    'pov',
    'param',
] as const;

/** Avaiable file extensions for export */
export type ExportFileExtension = (typeof ExportFileExtensionList)[number];

const CommonExportExtensionsForSave = {
    STL: ['stl'],
    OFF: ['off'],
    '3MF': ['3mf'],
    CSG: ['csg'],
    DXF: ['dxf'],
    SVG: ['svg'],
    PNG: ['png'],
    PDF: ['pdf'],
    'Echo file output': ['echo'],
    AST: ['ast'],
    TERM: ['term'],
    NEF3: ['nef3'],
    NEFDBG: ['nefdbg'],
} satisfies Record<string, ExportFileExtension[]>;

const ExportExtensionsForSave_2021_01 = {
    ...CommonExportExtensionsForSave,
    AMF: ['amf'],
} satisfies Record<string, ExportFileExtension[]>;

const ExportExtensionsForSave_2026_11 = {
    ...CommonExportExtensionsForSave,
    OBJ: ['obj'],
    WRL: ['wrl'],
    POV: ['pov'],
    PARAM: ['param'],
} satisfies Record<string, ExportFileExtension[]>;

/** Returns the exportable extensions supported by the executable version. */
export function getExportFileExtensionList(
    executable: OpenscadExecutable | undefined
): readonly ExportFileExtension[] {
    return (executable?.version.isAtLeast({ major: 2026, minor: 11 }) ?? true)
        ? ExportFileExtensionList_2026_11
        : ExportFileExtensionList_2021_01;
}

/** File types used in a save dialogue for the executable version. */
export function getExportExtensionsForSave(
    executable: OpenscadExecutable | undefined
): Record<string, ExportFileExtension[]> {
    return (executable?.version.isAtLeast({ major: 2026, minor: 11 }) ?? true)
        ? ExportExtensionsForSave_2026_11
        : ExportExtensionsForSave_2021_01;
}
