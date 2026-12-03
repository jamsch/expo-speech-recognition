---
"expo-speech-recognition": patch
---

Fix several races between `start()`, `stop()` and `abort()`.

iOS:

- `stop()` and `abort()` now cancel a `start()` that is still running its permission checks, creating the recognizer or setting up the audio session. Before this, calling `abort()` right after `start()` emitted `end` and then started recognition anyway, with the microphone on.
- Calling `start()` while recognition is running no longer ends the new session with a `no-speech` error, and the previous session's `end` now arrives before the new `start`.
- Calling `start()` with a different `lang` while recognition is running now ends the previous session.
- An `abort()` during startup no longer emits `end` two or three times.

Android:

- `abort()` now cancels a `start()` that hasn't begun, and its `aborted` error no longer arrives before the `audiostart` of the session it aborts.
- Stopping a continuous session no longer emits `audioend` and `end` twice.
- `stop()` now emits `end` when nothing is running. Before this it left the state at `stopping`.
- The library no longer writes transcripts, contextual strings, `androidIntentOptions` values, audio file paths or recognition support details to logcat.

Both platforms now emit `audioend` only after an `audiostart`. Calling `abort()` while idle on Android used to emit one.
