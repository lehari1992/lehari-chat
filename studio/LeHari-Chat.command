#!/bin/zsh
cd "${0:A:h}" || exit 1
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
url=http://127.0.0.1:48372
ready(){ /usr/bin/curl --noproxy '*' -sSf --max-time 1 "$url/health" 2>/dev/null | /usr/bin/grep -q 'LeHari-Chat-Studio'; }
if ready; then /usr/bin/open "$url"; exit; fi
node studio.mjs &
pid=$!
for i in {1..40}; do
  if ready; then
    echo "LeHari Chat radi lokalno. Za zaustavljanje pritisni Control + C."
    /usr/bin/open "$url"
    trap 'kill "$pid" 2>/dev/null' EXIT INT TERM
    wait "$pid"
    exit
  fi
  sleep .25
done
echo "Provjeri Node 24 i port 48372."
kill "$pid" 2>/dev/null
exit 1
