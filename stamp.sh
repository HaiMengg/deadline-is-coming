#!/bin/sh
# Run before committing: ties index.html to the exact art/data/game files, so browsers never mix old and new ones.
cd "$(dirname "$0")" || exit 1
for f in art data game; do
  v=$(shasum "$f.js" | cut -c1-8)
  sed -i.bak -E "s#src=\"$f\.js(\?v=[0-9a-f]*)?\"#src=\"$f.js?v=$v\"#" index.html
done
rm -f index.html.bak
grep -o 'src="[a-z]*\.js?v=[0-9a-f]*"' index.html
