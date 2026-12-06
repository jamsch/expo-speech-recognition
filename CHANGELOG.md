# expo-speech-recognition

## 58.2.0

### Minor Changes

- e0fd8ff: Add an `androidAudioFocus` option that pauses other apps' audio while you recognize from the microphone on Android.

  Pass `androidAudioFocus: true` to `start()`. Music and podcast players pause when recognition starts and resume when it ends. The option is off by default.

  - You mostly need it with `continuous` or `recordingOptions.persist`. Without those, some recognition services, such as Google's, already pause other audio themselves.
  - It does nothing when `audioSource` is set, because the microphone isn't used.
  - The library holds focus for one session at a time. If you call `start()` again from the `end` event, other apps can resume for a moment between sessions.
  - iOS is unchanged. Use `iosCategory` there.

## 58.1.2

### Patch Changes

- 852a532: Fix several races between `start()`, `stop()` and `abort()`.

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

## 58.1.1

### Patch Changes

- 22b1886: Fix compatibility-wrapper listener identity so event types and capture options stay independent, duplicate listeners are ignored, and once listeners are removed before their callbacks run.

## 58.1.0

### Minor Changes

- b1b1bf5: feat(ios): add a Package.swift for Expo's SwiftPM preview. CocoaPods builds don't change. SwiftPM builds need `expo` 58.0.19 or later.

## 58.0.2

### Patch Changes

- f3129dc: fix(ios): emit a `not-allowed` error when `requiresOnDeviceRecognition` is set but on-device recognition is unavailable for the locale, instead of silently falling back to network recognition

## 58.0.1

### Patch Changes

- d82e88b: fix(types): add missing `"too-many-requests"` to `ExpoSpeechRecognitionErrorCode` (emitted on Android 12+). Thanks @njbrake for reporting!

## 58.0.0

### Major Changes

- fbefdcb: Align the package version with Expo SDK 58 and upgrade the example app to React Native 0.88 and React 19.3.

  The existing Expo Modules API remains supported. No speech recognition API changes are introduced.

## 57.1.1

### Patch Changes

- cf5e435: fix(android): catch thrown errors on `SpeechRecognizer.destroy()` - this usually only affects Android 11 and below when service cannot be unbound.

## 57.1.0

### Minor Changes

- 84bc8b6: Add `timestamp` to the `audiostart` and `audioend` events ([#179](https://github.com/jamsch/expo-speech-recognition/issues/179)). It's the epoch time in milliseconds when capturing started or stopped, recorded natively so a busy JS thread can't delay it. Use it to line up app events with positions in a persisted recording.

  Android: `audiostart` reported `uri` as the string `"file://null"` when recording without `recordingOptions.persist`. It's now `null`, matching `audioend` and iOS.

## 57.0.0

### Major Changes

- 05b9ab0: Official support for Expo SDK 57 (React Native 0.86). Install `expo-speech-recognition@^57.0.0`.

  There were no breaking changes in SDK 57/RN 0.86. But still keeping this package version aligned with the Expo SDK versioning.

## 56.0.4

### Patch Changes

- dd5fd85: Fix Android speech recognition in minified release builds by generating optimized Expo Modules record metadata. Pass string-list intent options using Android's `ArrayList<String>` extra format.

## 56.0.3

### Patch Changes

- 386ef0d: (internal) fix TS errors for DOM SpeechRecognition typings

## 56.0.2

### Patch Changes

- f622d3b: fix ios permission requests resolving granted: false right after the user grants
- a7a6c68: chore: expo bump
  - Bump expo version to latest
  - Bump module-scripts to v56 to match expo
  - Update lockfile to fix vulnerabilities

## 56.0.1

### Patch Changes

- e3f0fdf: - Fix `getSupportedLocales` and `androidTriggerOfflineModelDownload` double-resolve issue for Android when called multiple times.
- **Type breakages**: `androidTriggerOfflineModelDownload()` has a renamed status enum (from `download_canceled` to `download_scheduled`).

## 56.0.0

### Major Changes

- e6a5ce6: Add support for Expo SDK 56. From SDK 56, versioning for expo-speech-recognition has changed to be in line with Expo versioning. So this means for Expo 56, you can now install expo-speech-recognition ^56.0.0 and in the future, install 57.0.0 when SDK 57 comes out.

  With this version, the minimum iOS version has also been increased from 13.4 to 16.4.

## 3.1.3

### Patch Changes

- 8c06f3e: Removed tvOS from the podspec, as Speech API is not available there

## 3.1.2

### Patch Changes

- 5f3bd93: Avoid restarting the iOS audio engine during audio route changes while the app
  is leaving the foreground, which could still crash some speech-recognition
  sessions after the 3.1.1 input-node readiness fix.

## 3.1.1

### Patch Changes

- 356a4d7: (iOS) Fixed a crash on audio route changes when the audio input node isn't ready

## 3.1.0

### Minor Changes

- b14dcc3: (iOS) Added support for handling audio interruptions and route changes on iOS. With these changes this means:

  - When the audio route changes (e.g. a bluetooth headset connects), this library will try to switch the recording microphone and keep speech recognition active.
    - If this fails, you'll receive the following error alongside the `end` event:

  ```json
  {
    "code": "audio-capture",
    "message": "Audio route changed and failed to restart the audio engine"
  }
  ```

  - When receiving an interruption (e.g. phone call, Siri, alarm), you'll receive this `error` event alongside the `end` event:

  ```json
  {
    "code": "interrupted",
    "message": "Audio session was interrupted"
  }
  ```

## 3.0.1

### Patch Changes

- 7a64d6e: (iOS) Allow passing through folder URIs for audio persistence.

  You can now do the following on Android and iOS:

  ```ts
  import { ExpoSpeechRecognitionModule } from "expo-speech-recognition";
  import { Directory, Paths } from "expo-file-system";

  const outputDirectory = new Directory(Paths.join(Paths.cache, "recordings"));

  // Create the folder, if it doesn't exist yet (Android does not yet create intermediates)
  outputDirectory.create({ intermediates: true, idempotent: true });

  // Start speech recognition with a custom directory
  ExpoSpeechRecognitionModule.start({
    lang: "en-US",
    recordingOptions: {
      persist: true,
      // e.g. "file:///data/user/0/com.yourapp.app/cache/recordings/"
      outputDirectory: outputDirectory.uri,
    },
  });
  ```

## 3.0.0

### Major Changes

- 3b48113: With this major version change, we've removed some top-level exports from the base `expo-speech-recognition` library.
  Instead you'll now need to call the function directly from `ExpoSpeechRecognitionModule`. This was changed to address
  issues with regards to symbol bindings.

  The list of removed exports:

  ```ts
  // Removed
  import { getSupportedLocales } from "expo-speech-recognition";
  // Instead use:
  ExpoSpeechRecognitionModule.getSupportedLocales();
  ```

  ```ts
  // Removed
  import { getSpeechRecognitionServices } from "expo-speech-recognition";
  // Instead use:
  ExpoSpeechRecognitionModule.getSpeechRecognitionServices();
  ```

  ```ts
  // Removed
  import { supportsOnDeviceRecognition } from "expo-speech-recognition";
  // Instead use:
  ExpoSpeechRecognitionModule.supportsOnDeviceRecognition();
  ```

  ```ts
  // Removed
  import { supportsRecording } from "expo-speech-recognition";
  // Instead use:
  ExpoSpeechRecognitionModule.supportsRecording();
  ```

  ```ts
  // Removed
  import { setCategoryIOS } from "expo-speech-recognition";
  // Instead use:
  ExpoSpeechRecognitionModule.setCategoryIOS({ ... });
  ```

  ```ts
  // Removed
  import { getAudioSessionCategoryAndOptionsIOS } from "expo-speech-recognition";
  // Instead use:
  ExpoSpeechRecognitionModule.getAudioSessionCategoryAndOptionsIOS();
  ```

  ```ts
  // Removed
  import { setAudioSessionActiveIOS } from "expo-speech-recognition";
  // Instead use:
  ExpoSpeechRecognitionModule.setAudioSessionActiveIOS(true, { ... });
  ```

  ```ts
  // Removed
  import { androidTriggerOfflineModelDownload } from "expo-speech-recognition";
  // Instead use:
  ExpoSpeechRecognitionModule.androidTriggerOfflineModelDownload({ ... });
  ```

  ```ts
  // Removed
  import { isRecognitionAvailable } from "expo-speech-recognition";
  // Instead use:
  ExpoSpeechRecognitionModule.isRecognitionAvailable();
  ```

  ```ts
  // Removed
  import { getDefaultRecognitionService } from "expo-speech-recognition";
  // Instead use:
  ExpoSpeechRecognitionModule.getDefaultRecognitionService();
  ```

  ```ts
  // Removed
  import { getAssistantService } from "expo-speech-recognition";
  // Instead use:
  ExpoSpeechRecognitionModule.getAssistantService();
  ```

  ```ts
  // Removed
  import { addSpeechRecognitionListener } from "expo-speech-recognition";
  // Instead use:
  ExpoSpeechRecognitionModule.addListener("foo", (event) => { ... });
  ```

## 2.1.5

### Patch Changes

- 9010d14: Android: Use `VOICE_RECOGNITION` audio source input by default and harden the record loop to gracefully handle read errors

## 2.1.4

### Patch Changes

- a3aef4e: Add native event error codes for Android.

  For advanced use cases where you'd like to debug the platform's underlying speech recognizer you can now access `event.code` from the error event. For Android, you can import the `SpeechRecognizerErrorAndroid` enum to match against this code.

  Error codes with the value of `-1` are thrown by this library and not by the `SpeechRecognizer`.

  Example use case: differentiating between `ERROR_NETWORK` and `ERROR_NETWORK_TIMEOUT` are currently mapped to `network` on `event.error`. With this change you can now use `event.code` to see the exact error that was thrown.

  ```ts
  import {
    SpeechRecognizerErrorAndroid,
    useSpeechRecognitionEvent,
  } from "expo-speech-recognition";

  useSpeechRecognitionEvent("error", (event) => {
    if (Platform.OS === "android") {
      switch (event.code) {
        case SpeechRecognizerErrorAndroid.ERROR_NETWORK:
          break;
        case SpeechRecognizerErrorAndroid.ERROR_NETWORK_TIMEOUT:
          break;
        case -1:
          // An error usually thrown by the this library
          break;
      }
    }
  });
  ```

## 2.1.3

### Patch Changes

- 86b0b5b: Fixed an Android unhandled `ArrayIndexOutOfBoundsException` crash when the audio recording fails.

  This may happen when [`audioRecorder.read()`](<https://developer.android.com/reference/android/media/AudioRecord#read(short[],%20int,%20int,%20int)>) returns [`ERROR_INVALID_OPERATION`](https://developer.android.com/reference/android/media/AudioRecord#ERROR_INVALID_OPERATION), [`ERROR_BAD_VALUE`](https://developer.android.com/reference/android/media/AudioRecord#ERROR_BAD_VALUE), [`ERROR_DEAD_OBJECT`](https://developer.android.com/reference/android/media/AudioRecord#ERROR_DEAD_OBJECT), or the more generic [`ERROR`](https://developer.android.com/reference/android/media/AudioRecord#ERROR)

## 2.1.2

### Patch Changes

- 3898ff6: iOS: Changed the default file extension of recordings from .caf to .wav

  The recording files always had WAV headers so the file extension now accurately matches this.

## 2.1.1

### Patch Changes

- dd8d0dd: Fix: restricted speech recognition permissions for iOS will now be classified as "denied" instead of "undetermined"

  You can now use `restricted` to check whether the Speech Recognition permission is restricted:

  ```ts
  const permissions =
    await ExpoSpeechRecognitionModule.requestPermissionsAsync();
  if (!permissions.granted) {
    if (permissions.restricted) {
      // Ask user to enable speech recognition on their device, either in:
      // Settings -> Screen Time -> Content & Privacy Restrictions -> Speech Recognition
      // or Settings -> General -> VPN & Device Management
      // (if it is part of a MDM profile, see: https://support.apple.com/en-us/guide/deployment/depc0aadd3fe/web)
    } else {
      // Ask user to enable speech recognition for your app
    }
    return;
  }
  ```

## 2.1.0

### Minor Changes

- c6cb064: Added `iosVoiceProcessingEnabled` option to prevent microphone feedback from speakers for iOS

## 2.0.0

### Major Changes

- 71461d1: Added support for Expo SDK 53

## 1.1.1

### Patch Changes

- 46d8490: Add type guards to Web Speech API to avoid unresolved references

## 1.1.0

### Minor Changes

- 7fa9bc6: Implemented long form file-based transcriptions for iOS. This change circumvents the undocumented 1-minute limitation in [`SFSpeechURLRecognitionRequest
`](https://developer.apple.com/documentation/speech/sfspeechurlrecognitionrequest).

## 1.0.1

### Patch Changes

- e4c54f1: Fixed handling of interim and final results on web
- d3d3d63: Separate microphone and recognizer permissions

## 1.0.0

### Major Changes

- 8a3f597: Support for SDK 52.

### Breaking Changes:

- Removed `ExpoSpeechRecognitionModuleEmitter`. Use `ExpoSpeechRecognitionModule.addListener` instead.

## 0.2.25

### Patch Changes

- 24693ad: Initial release!
