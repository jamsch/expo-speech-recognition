// swift-tools-version: 6.2
import PackageDescription

// Expo's SwiftPM plugin builds this manifest through a symlink to this directory at
// `<app>/ios/build/generated/autolinking/expo/direct/expo-speech-recognition`. Relative package
// paths such as `../ExpoModulesCoreHeaders` resolve against that symlink, not against this directory.
let package = Package(
  name: "expo-speech-recognition",
  platforms: [
    .iOS("16.4")
  ],
  products: [
    .library(name: "ExpoSpeechRecognition", targets: ["ExpoSpeechRecognition"])
  ],
  dependencies: [
    .package(path: "../ExpoModulesCoreHeaders")
  ],
  targets: [
    .target(
      name: "ExpoSpeechRecognition",
      dependencies: [
        .product(name: "ExpoModulesCoreHeaders", package: "ExpoModulesCoreHeaders")
      ],
      path: "ios",
      exclude: ["ExpoSpeechRecognition.podspec"]
    )
  ],
  swiftLanguageModes: [.v5]
)
