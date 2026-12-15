#!/bin/bash
# Build local test editions without replacing installed profiles or the release app.
set -euo pipefail
root=$(pwd)
target=${1:-"$root/dist"}
mkdir -p "$target"
target=$(realpath "$target")
dir=$(mktemp -d)
cp -r android docs windows.go "$dir/"
cd "$dir"
sed -i 's/cl.franatomy.study/cl.franatomy.atlastest/g;s/android:label="FR-ANATOMY"/android:label="FR-ANATOMY Atlas Test"/;s/versionName="3.0"/versionName="4.0-test"/;s/versionCode="30"/versionCode="40"/' android/AndroidManifest.xml android/Main.java
sed -i 's@cl/franatomy/study@cl/franatomy/atlastest@' android/build.sh
sed -i 's/37039/37040/' windows.go
GOOS=windows GOARCH=amd64 go build -o "$target/FR-Atlas-Test.exe" windows.go
bash android/build.sh
cp dist/FR-ANATOMY.apk "$target/FR-Atlas-Test.apk"
