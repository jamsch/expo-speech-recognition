---
"expo-speech-recognition": patch
---

iOS: `stop()` and `abort()` now cancel a `start()` that is still waiting on permissions or recognizer setup. Before this, calling `abort()` right after `start()` emitted `end` and then started recognition anyway, with the microphone on.

Android: the library no longer writes transcripts, contextual strings, `androidIntentOptions` values, audio file paths or recognition support details to logcat.
