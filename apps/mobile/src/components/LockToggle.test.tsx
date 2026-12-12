import { render, screen } from "@testing-library/react-native";
import { Platform } from "react-native";

import { initI18n } from "@/i18n";

import { LockToggle } from "./LockToggle";

jest.mock("@/lock/lockPolicy", () => ({
  canEnableLock: () => Promise.resolve({ ok: false, reason: "not_enrolled" }),
}));

const originalOS = Platform.OS;
beforeAll(() => initI18n("en"));
afterEach(() => {
  Platform.OS = originalOS;
});

describe("LockToggle", () => {
  it("Android: explains the missing screen lock without naming Face ID", async () => {
    Platform.OS = "android";
    await render(<LockToggle label="Turn on app lock" value={false} onChange={() => {}} />);
    expect(
      await screen.findByText("Set up a screen lock, face unlock or fingerprint in system settings to turn on app lock."),
    ).toBeTruthy();
    expect(screen.queryByText(/Face ID/)).toBeNull();
  });

  it("iOS: keeps the Face ID wording", async () => {
    Platform.OS = "ios";
    await render(<LockToggle label="Turn on app lock" value={false} onChange={() => {}} />);
    expect(await screen.findByText(/Face ID/)).toBeTruthy();
  });
});
