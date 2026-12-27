#!/usr/bin/env bash
# alias bat='batcat'
alias laz='lazygit'
# --model "workers-ai/@cf/zai-org/glm-4.7-flash"
alias pino='pi --no-session --thinking off --system-prompt "You are an expert, all-purpose tutor and personal assistant." --no-approve --no-context-files --no-prompt-templates --no-skills --no-tools'
alias py='uv run python'
alias python='uv run python'

# alias winhome-mount='sudo mount -t ntfs -o ro /dev/nvme0n1p3 /mnt/c'
# alias winhome-umount='sudo umount /mnt/c'
# alias winhome-lock='sudo chmod 500 /mnt/c'
# alias winhome-unlock='sudo chmod 555 /mnt/c'

# z and zi
if command -v zoxide >/dev/null 2>&1; then
    eval "$(zoxide init bash)"
fi
if command -v ruff >/dev/null 2>&1; then
    eval "$(ruff generate-shell-completion bash)"
fi
if command -v ty >/dev/null 2>&1; then
    eval "$(ty generate-shell-completion bash)"
fi
if command -v uv >/dev/null 2>&1; then
    eval "$(uv generate-shell-completion bash)"
fi
if command -v kubectl >/dev/null 2>&1; then
    source <(kubectl completion bash)
fi
if command -v fnm >/dev/null 2>&1; then
    eval "$(fnm env --shell bash)"
fi
