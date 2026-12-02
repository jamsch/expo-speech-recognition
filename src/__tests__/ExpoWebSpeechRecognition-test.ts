import { ExpoSpeechRecognitionModule } from "../ExpoSpeechRecognitionModule";
import { ExpoWebSpeechRecognition } from "../ExpoWebSpeechRecognition";

jest.mock("../ExpoSpeechRecognitionModule", () => ({
  ExpoSpeechRecognitionModule: { addListener: jest.fn() },
}));

type NativeListener = (payload: unknown) => void;
const listeners = new Map<string, Set<NativeListener>>();
const addListener = jest.mocked(ExpoSpeechRecognitionModule.addListener);

function emit(type: string) {
  for (const listener of [...(listeners.get(type) ?? [])]) {
    listener({});
  }
}

beforeEach(() => {
  listeners.clear();
  addListener.mockReset();
  addListener.mockImplementation((type, listener) => {
    const handlers = listeners.get(type) ?? new Set<NativeListener>();
    const handler = listener as NativeListener;
    handlers.add(handler);
    listeners.set(type, handlers);
    return {
      remove: () => {
        handlers.delete(handler);
      },
    };
  });
});

describe("ExpoWebSpeechRecognition listeners", () => {
  it("removes only the requested event type for a shared callback", () => {
    const recognition = new ExpoWebSpeechRecognition();
    const listener = jest.fn();
    recognition.addEventListener("start", listener);
    recognition.addEventListener("end", listener);

    recognition.removeEventListener("start", listener);
    emit("start");
    expect(listener).not.toHaveBeenCalled();
    emit("end");
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("ignores duplicate registrations and fully removes the listener", () => {
    const recognition = new ExpoWebSpeechRecognition();
    const listener = jest.fn();
    recognition.addEventListener("end", listener);
    recognition.addEventListener("end", listener);

    emit("end");
    expect(listener).toHaveBeenCalledTimes(1);
    recognition.removeEventListener("end", listener);
    emit("end");
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("matches capture when adding and removing listeners", () => {
    const recognition = new ExpoWebSpeechRecognition();
    const listener = jest.fn();
    recognition.addEventListener("end", listener, false);
    recognition.addEventListener("end", listener, { capture: false });
    recognition.addEventListener("end", listener, true);

    recognition.removeEventListener("end", listener, { capture: true });
    emit("end");
    expect(listener).toHaveBeenCalledTimes(1);
    recognition.removeEventListener("end", listener, false);
    emit("end");
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("leaves registrations intact when removing an unknown event type", () => {
    const recognition = new ExpoWebSpeechRecognition();
    const listener = jest.fn();
    recognition.addEventListener("end", listener);
    recognition.removeEventListener("start", listener);

    emit("end");
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("removes a once listener without removing its other event types", () => {
    const recognition = new ExpoWebSpeechRecognition();
    const listener = jest.fn();
    recognition.addEventListener("start", listener, { once: true });
    recognition.addEventListener("end", listener);

    emit("start");
    expect(listener).toHaveBeenCalledTimes(1);
    emit("start");
    expect(listener).toHaveBeenCalledTimes(1);
    emit("end");
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("removes a once listener before calling it during nested delivery", () => {
    const recognition = new ExpoWebSpeechRecognition();
    const listener = jest.fn(() => {
      if (listener.mock.calls.length === 1) emit("end");
    });
    recognition.addEventListener("end", listener, { once: true });

    emit("end");
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("preserves a listener registered again inside its once callback", () => {
    const recognition = new ExpoWebSpeechRecognition();
    const listener = jest.fn(() => {
      recognition.addEventListener("end", listener, { once: true });
    });
    recognition.addEventListener("end", listener, { once: true });

    emit("end");
    emit("end");
    expect(listener).toHaveBeenCalledTimes(2);
    recognition.removeEventListener("end", listener);
    emit("end");
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("keeps different callbacks and recognition instances independent", () => {
    const recognition = new ExpoWebSpeechRecognition();
    const otherRecognition = new ExpoWebSpeechRecognition();
    const listener = jest.fn();
    const otherListener = jest.fn();
    recognition.addEventListener("end", listener);
    recognition.addEventListener("end", otherListener);
    otherRecognition.addEventListener("end", listener);
    recognition.removeEventListener("end", listener);

    emit("end");
    expect(listener).toHaveBeenCalledTimes(1);
    expect(otherListener).toHaveBeenCalledTimes(1);
  });
});
