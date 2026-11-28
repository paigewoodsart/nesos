#!/bin/bash
# Double-click to build Nesos for iPhone and Mac.
# Writes build.log (errors only) and build-full.log next to this file
# so Claude can read the results.
cd "$(dirname "$0")"
: > build.log
for TARGET in "iOS|generic/platform=iOS Simulator" "Mac|platform=macOS"; do
  NAME="${TARGET%%|*}"
  DEST="${TARGET#*|}"
  echo "=== Building for $NAME ===" | tee -a build.log
  xcodebuild -project Nesos/Nesos.xcodeproj -scheme Nesos \
    -destination "$DEST" -derivedDataPath .build \
    CODE_SIGNING_ALLOWED=NO build > "build-full-$NAME.log" 2>&1
  grep -E "error:|BUILD SUCCEEDED|BUILD FAILED" "build-full-$NAME.log" | sort -u | tee -a build.log
done
# This is only a build check. Remove the built app copies so they don't show
# up in Spotlight and Launchpad as extra "Nesos" apps. The rest of .build
# stays, which keeps the next check fast.
find .build/Build/Products -maxdepth 2 -name "*.app" -exec rm -rf {} + 2>/dev/null
echo ""
echo "Done. You can close this window and tell Claude."
