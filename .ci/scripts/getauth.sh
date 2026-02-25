#!/usr/bin/env bash
set +x
> auth.env
  curl -s \
     --header "X-Vault-Token: hvs.$VAULT_TOKEN" \
     --request GET "${VAULT_ADDR}/v1/${JOB}/data/connection_parametrs" | jq -r '.data.data | to_entries[] | "\(.key)=\"\(.value|gsub("\\\\";"\\\\") | gsub("\""; "\\\""))\""' >>  auth.env
echo "" >> auth.env
set -x