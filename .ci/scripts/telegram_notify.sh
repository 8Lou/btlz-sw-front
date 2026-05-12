#!/usr/bin/env bash
set -uo pipefail

export TG_CHAT_ID=$(eval echo \$$TG_CHAT_ID_VAR)
export TG_THREAD_ID=$(eval echo \$$TG_THREAD_ID_VAR)

: "${TG_BOT_TOKEN:?}"
: "${TG_CHAT_ID:?}"

date_value="$(date '+%Y-%m-%d %H:%M:%S')"
branch="${CI_COMMIT_REF_NAME:-unknown}"
user="${GITLAB_USER_LOGIN:-unknown}"
pipeline_url="${CI_PIPELINE_URL:-unknown}"

if [ "${CI_JOB_STATUS:-failed}" = "success" ]; then
  text="Деплой прошёл успешно!✅
Дата: $date_value
Ветка: $branch
Инициатор: $user
Пайплайн: $pipeline_url"
else
  text="Деплой завершился с ошибкой!❌
Дата: $date_value
Ветка: $branch
Инициатор: $user
Пайплайн: $pipeline_url"
fi

curl -sS -X POST "https://api.telegram.org/bot${TG_BOT_TOKEN}/sendMessage" \
  -d chat_id="$TG_CHAT_ID" \
  -d message_thread_id="${TG_THREAD_ID:-}" \
  --data-urlencode "text=$text" || true

exit 0