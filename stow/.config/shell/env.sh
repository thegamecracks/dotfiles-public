#!/usr/bin/env bash

if [ -f /usr/share/bash-completion/bash_completion ]; then
  . /usr/share/bash-completion/bash_completion
elif [ -f /etc/bash_completion ]; then
  . /etc/bash_completion
fi

export EDITOR="$HOME/.local/bin/micro"
export MANPAGER="bat -plman"
export BUN_INSTALL="$HOME/.bun"

# Share CHROME with mq-crawl
# https://github.com/harehare/mq/blob/v0.11.1/crates/mq-crawler/src/http_client.rs#L264
# https://github.com/mattsse/chromiumoxide/blob/v0.9.1/src/detection.rs#L30
CHROME_CACHE="$HOME/.cache/puppeteer/chrome"
if [ -d "$CHROME_CACHE" ]; then
    CHROME="$(find "$CHROME_CACHE" -name chrome -type f | head -1)"
    export CHROME
fi

# https://blog.lostinmyterminal.com/shell/2015/01/09/path-prepend.html
path_append() {
    if [ -d "$1" ] && [[ ":$PATH:" != *":$1:"* ]]; then
        PATH="${PATH:+"$PATH:"}$1"
    fi
}

path_prepend() {
    if [ -d "$1" ] && [[ ":$PATH:" != *":$1:"* ]]; then
        PATH="$1${PATH:+":$PATH"}"
    fi
}


path_prepend "$HOME/bin"
path_prepend "$HOME/.local/bin"
path_prepend "$BUN_INSTALL/bin"
path_prepend "$HOME/.go/bin"
path_append "$(go env GOPATH)/bin"

. "$HOME/.local/bin/env"
. "$HOME/.cargo/env"

# set -o allexport
source "$HOME/.config/shell/.env"
# set +o allexport
