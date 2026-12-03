---
"expo-speech-recognition": patch
---

Fix several races between `start()`, `stop()` and `abort()`.

iOS:

- `stop()` and `abort()` now cancel a `start()` that is still setting up (permission checks, recognizer creation, audio session). Before this, calling `abort()` right after `start()` emitted `end` and then started recognition anyway, with the microphone on.
- Calling `start()` while recognition is running no longer ends the new session with a `no-speech` error, and the previous session's `end` now arrives before the new `start`.
- Calling `start()` with a different `lang` while recognition is running now ends the previous session.
- `end` is no longer emitted two or three times when `abort()` lands during startup.

Android:

- `abort()` now cancels a `start()` that hasn't begun, and its `aborted` error no longer arrives before the `audiostart` of the session it aborts.
- `end` and `audioend` are no longer emitted twice when a continuous session is stopped.
- `stop()` now emits `end` when nothing is running. Before this it left the state at `stopping`.
- The library no longer writes transcripts, contextual strings, `androidIntentOptions` values, audio file paths or recognition support details to logcat.

Both platforms: `audioend` is now only emitted after an `audiostart`. Calling `abort()` while idle on Android used to emit one.
