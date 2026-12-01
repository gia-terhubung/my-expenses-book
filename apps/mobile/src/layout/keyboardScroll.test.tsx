import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { Dimensions, Keyboard, Platform, ScrollView, StyleSheet, TextInput } from "react-native";

import { useKeyboardForm } from "./keyboardScroll";

/** iOS (jest-expo default): the field being typed in stays above the keyboard. */
type Listener = (e: { endCoordinates: { height: number; screenY: number } }) => void;
const listeners: Record<string, Listener> = {};
let scrollTo: jest.Mock;
let fieldY = 0;

/** Points the hook's ref at the ScrollView with a spy for scrollTo (outside the component). */
function attach(target: { current: unknown }, node: unknown) {
  if (node) (node as unknown as { scrollTo: unknown }).scrollTo = scrollTo;
  target.current = node;
}

function Form() {
  const { scrollProps, bottomRoom } = useKeyboardForm();
  return (
    <ScrollView
      testID="form"
      {...scrollProps}
      ref={(node) => attach(scrollProps.ref as { current: unknown }, node)}
      contentContainerStyle={{ paddingBottom: bottomRoom }}
    >
      <TextInput testID="a" />
      <TextInput testID="b" />
    </ScrollView>
  );
}

beforeEach(() => {
  scrollTo = jest.fn();
  jest.useFakeTimers();
  jest.spyOn(Keyboard, "addListener").mockImplementation(((event: string, cb: Listener) => {
    listeners[event] = cb;
    return { remove: jest.fn() };
  }) as never);
  jest.spyOn(TextInput.State, "currentlyFocusedInput").mockImplementation(
    () =>
      ({
        measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => cb(0, fieldY, 300, 44),
      }) as never,
  );
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const KEYBOARD = { endCoordinates: { height: 336, screenY: 538 } };

describe("useKeyboardForm", () => {
  it("scrolls the focused field above the keyboard when it opens", async () => {
    await render(<Form />);
    fieldY = 600;
    await act(async () => {
      listeners.keyboardDidShow(KEYBOARD);
      jest.advanceTimersByTime(60);
    });
    expect(scrollTo).toHaveBeenLastCalledWith({ y: 600 + 44 + 24 - 538, animated: true });
  });

  it("scrolls to a second field focused while the keyboard is up", async () => {
    await render(<Form />);
    fieldY = 300; // first field already visible
    await act(async () => {
      listeners.keyboardDidShow(KEYBOARD);
      jest.advanceTimersByTime(60);
    });
    expect(scrollTo).not.toHaveBeenCalled();
    fieldY = 700; // second field, under the keyboard
    await act(async () => {
      fireEvent(screen.getByTestId("b"), "focus");
      jest.advanceTimersByTime(60);
    });
    expect(scrollTo).toHaveBeenLastCalledWith({ y: 700 + 44 + 24 - 538, animated: true });
  });

  describe("Android (edge-to-edge: the window does not resize for the keyboard)", () => {
    const original = Platform.OS;
    beforeEach(() => {
      Platform.OS = "android";
    });
    afterEach(() => {
      Platform.OS = original;
    });

    it("scrolls the focused field above the keyboard when it opens", async () => {
      await render(<Form />);
      fieldY = 600;
      await act(async () => {
        listeners.keyboardDidShow(KEYBOARD);
        jest.advanceTimersByTime(60);
      });
      expect(scrollTo).toHaveBeenLastCalledWith({ y: 600 + 44 + 24 - 538, animated: true });
    });

    it("gives the form the keyboard's height as bottom room, and takes it back on keyboardDidHide", async () => {
      // Window ends at the keyboard's bottom: 538 + 336, no navigation bar.
      jest.spyOn(Dimensions, "get").mockReturnValue({ width: 360, height: 874, scale: 2, fontScale: 1 });
      await render(<Form />);
      const room = () =>
        StyleSheet.flatten(screen.getByTestId("form").props.contentContainerStyle).paddingBottom;
      const base = room(); // FORM_BOTTOM_ROOM, fixed when the module loads
      await act(async () => listeners.keyboardDidShow(KEYBOARD));
      expect(room()).toBe(base + 336);
      await act(async () => listeners.keyboardDidHide(KEYBOARD));
      expect(room()).toBe(base);
    });

    it("counts the navigation bar under the keyboard: the form runs under it, the reported height leaves it out", async () => {
      // Edge-to-edge window 898 tall: keyboard top 538, keyboard 336 above a 24 navigation bar.
      jest.spyOn(Dimensions, "get").mockReturnValue({ width: 360, height: 898, scale: 2, fontScale: 1 });
      await render(<Form />);
      const room = () =>
        StyleSheet.flatten(screen.getByTestId("form").props.contentContainerStyle).paddingBottom;
      const base = room();
      await act(async () => listeners.keyboardDidShow(KEYBOARD));
      expect(room()).toBe(base + 360);
    });

    it("never gives less room than the keyboard's height (window metrics off, e.g. a pop-up window)", async () => {
      jest.spyOn(Dimensions, "get").mockReturnValue({ width: 360, height: 700, scale: 2, fontScale: 1 });
      await render(<Form />);
      const room = () =>
        StyleSheet.flatten(screen.getByTestId("form").props.contentContainerStyle).paddingBottom;
      const base = room();
      await act(async () => listeners.keyboardDidShow(KEYBOARD));
      expect(room()).toBe(base + 336);
    });
  });

  it("does not scroll on focus while the keyboard is down", async () => {
    await render(<Form />);
    fieldY = 700;
    await act(async () => {
      fireEvent(screen.getByTestId("b"), "focus");
      jest.advanceTimersByTime(60);
    });
    expect(scrollTo).not.toHaveBeenCalled();
  });
});
