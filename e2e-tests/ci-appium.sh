#!/usr/bin/env bash
set -e

APK_PATH="$GITHUB_WORKSPACE/android-app/app/build/outputs/apk/debug/app-debug.apk"
echo "Installing APK: $APK_PATH"
adb install -r "$APK_PATH"

appium --port 4723 >/tmp/appium.log 2>&1 &
APPIUM_PID=$!
trap "kill $APPIUM_PID 2>/dev/null || true" EXIT

for i in $(seq 1 25); do
  if curl -sf http://127.0.0.1:4723/status >/dev/null; then
    break
  fi
  sleep 1
done

cd "$GITHUB_WORKSPACE/e2e-tests"
if ! APP_PATH="$APK_PATH" APPIUM_HOST=127.0.0.1 APPIUM_PORT=4723 APPIUM_OPTIONAL=false npm run test:appium; then
  echo "=== Appium Server Log (last 60 lines) ==="
  tail -n 60 /tmp/appium.log || true
  if [ -f reports/appium/report.json ]; then
    node -e "const r=require('./reports/appium/report.json'); console.log('Failed sample:', r.results.filter(x=>x.status==='failed').slice(0,5));"
  fi
  exit 1
fi
