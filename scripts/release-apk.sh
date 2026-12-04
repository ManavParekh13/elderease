#!/usr/bin/env bash
# Attach a finished EAS APK to a GitHub Release.
# Usage: scripts/release-apk.sh v1.0.0 path/to/elderease.apk
# (Download the APK from the EAS build page first, or pass the build URL as $2 and it is downloaded.)
set -euo pipefail
tag="${1:?tag, e.g. v1.0.0}"
apk="${2:?path or https URL of the APK}"
if [[ "$apk" == https://* ]]; then
  curl -fL --retry 3 -o "elderease-${tag}.apk" "$apk"
  apk="elderease-${tag}.apk"
fi
gh release create "$tag" "$apk#ElderEase ${tag} (Android APK)" \
  --title "ElderEase ${tag}" \
  --notes "Android APK built with EAS (preview profile). Install by opening the file on an Android phone (allow installs from this source). See the README for what works on Android vs. the web demo."
