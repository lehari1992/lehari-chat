#!/bin/zsh
cd "${0:A:h}" || exit 1
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
url=http://127.0.0.1:48372
studio="."
ready(){ /usr/bin/curl --noproxy '*' -sSf --max-time 1 "$url/health" 2>/dev/null | /usr/bin/grep -q '"speech":"offline"'; }
show_prompter(){ /usr/bin/open -a Safari "$url/founder-reel"; }
if ready; then show_prompter; exit; fi
if [[ ! -f "$studio/speech.mjs" ]]; then echo 'Ne mogu da nađem LeHari Chat Studio.'; exit 1; fi
node "$studio/studio.mjs" &
pid=$!
trap 'kill "$pid" 2>/dev/null' EXIT
trap 'exit 0' INT TERM
for i in {1..50}; do
  if ready; then
    echo "Teleprompter je spreman. Ovaj prozor ostavi otvoren dok snimaš. Za prekid pritisni Control + C."
    show_prompter
    wait "$pid"
    exit
  fi
  sleep .2
done
echo 'Ako je pokrenuta starija verzija Studija, prvo je zatvori. Zatim ponovo otvori Prati-glas.command.'
exit 1
