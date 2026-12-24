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
eval "$(zoxide init bash)"
eval "$(ruff generate-shell-completion bash)"
eval "$(ty generate-shell-completion bash)"
eval "$(uv generate-shell-completion bash)"
source <(kubectl completion bash)
eval "$(fnm env --shell bash)"
