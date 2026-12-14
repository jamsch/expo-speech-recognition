---
"expo-speech-recognition": patch
---

Android: fix a race where restarting recognition right after it ended destroyed the new session's recognizer and recorder.
