/**
 * i18next context for lock copy: Android gets its own wording ("face unlock", "screen lock"),
 * because Face ID is Apple's name and Android users never see it. Use as
 * `t(key, { context: lockCopyContext(Platform.OS) })`; iOS falls back to the plain key.
 * Takes the OS as an argument so it stays free of react-native (testable under plain Node).
 */
export function lockCopyContext(os: string): "android" | undefined {
  return os === "android" ? "android" : undefined;
}
