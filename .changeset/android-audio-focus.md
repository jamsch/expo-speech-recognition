---
"expo-speech-recognition": minor
---

Add an `androidAudioFocus` option that pauses other apps' audio while you recognize from the microphone on Android.

Pass `androidAudioFocus: true` to `start()`. Music and podcast players pause when recognition starts and resume when it ends. The option is off by default.

- You mostly need it with `continuous` or `recordingOptions.persist`. Without those, some recognition services, such as Google's, already pause other audio themselves.
- It does nothing when `audioSource` is set, because the microphone isn't used.
- The library holds focus for one session at a time. If you call `start()` again from the `end` event, other apps can resume for a moment between sessions.
- iOS is unchanged. Use `iosCategory` there.
