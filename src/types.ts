/**-----------------------------------------------------------------------------
 * Types
 *
 * Shared utility types used throughout the extension.
 *----------------------------------------------------------------------------*/

/** Extract the union of an object's property values */
export type ObjectValues<T> = T[keyof T];
