import { render } from "@testing-library/react-native";
import { Platform } from "react-native";

import { ThemedNavigationBar } from "./ThemedNavigationBar";

const mockSetStyle = jest.fn();
jest.mock("expo-navigation-bar", () => ({ setStyle: (s: string) => mockSetStyle(s) }));
let mockNative: object | null = {};
jest.mock("expo", () => ({ requireOptionalNativeModule: () => mockNative }));
let mockScheme: "light" | "dark" = "light";
jest.mock("./ThemeProvider", () => ({ useTheme: () => ({ scheme: mockScheme }) }));

const originalOS = Platform.OS;
beforeEach(() => {
  Platform.OS = "android";
  mockNative = {};
  mockSetStyle.mockClear();
});
afterAll(() => {
  Platform.OS = originalOS;
});

describe("ThemedNavigationBar (Android)", () => {
  it("light theme: dark buttons, so the Samsung taskbar draws light", async () => {
    mockScheme = "light";
    await render(<ThemedNavigationBar />);
    expect(mockSetStyle).toHaveBeenLastCalledWith("dark");
  });

  it("follows a dark-mode switch while the app is open (no activity recreate: uiMode is in configChanges)", async () => {
    mockScheme = "light";
    const view = await render(<ThemedNavigationBar />);
    mockScheme = "dark";
    await view.rerender(<ThemedNavigationBar />);
    expect(mockSetStyle).toHaveBeenLastCalledWith("light");
  });

  it("does nothing on a build without the native module (older development builds)", async () => {
    mockNative = null;
    await render(<ThemedNavigationBar />);
    expect(mockSetStyle).not.toHaveBeenCalled();
  });

  it("does nothing on iOS", async () => {
    Platform.OS = "ios";
    await render(<ThemedNavigationBar />);
    expect(mockSetStyle).not.toHaveBeenCalled();
  });
});
