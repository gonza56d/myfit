#!/bin/bash
# Source me: picks a JDK >= 25 for the Firebase emulators (firebase-tools 16 requires it).
# Prefers Homebrew's keg-only openjdk@25 / openjdk, falls back to the system java_home.
for cand in "$(brew --prefix openjdk@25 2>/dev/null)" "$(brew --prefix openjdk 2>/dev/null)"; do
  home="$cand/libexec/openjdk.jdk/Contents/Home"
  if [ -n "$cand" ] && [ -x "$home/bin/java" ]; then
    export JAVA_HOME="$home"
    export PATH="$JAVA_HOME/bin:$PATH"
    return 0 2>/dev/null || exit 0
  fi
done
if home="$(/usr/libexec/java_home -v 25+ 2>/dev/null)"; then
  export JAVA_HOME="$home"
  export PATH="$JAVA_HOME/bin:$PATH"
fi
