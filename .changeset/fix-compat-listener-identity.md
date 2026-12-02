---
"expo-speech-recognition": patch
---

Fix compatibility-wrapper listener identity so event types and capture options stay independent, duplicate listeners are ignored, and once listeners are removed before their callbacks run.
