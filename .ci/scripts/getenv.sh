#!/usr/bin/env bash
set +x
> .env
  curl -s \
     --header "X-Vault-Token: hvs.$VAULT_TOKEN" \
     --request GET "${VAULT_ADDR}/v1/${JOB}/data/sw-front" | jq -r '.data.data // {} | to_entries[] | "\(.key)=\(.value|tostring)"' > .env
echo "" >> .env
set -x

     #--request GET "${VAULT_ADDR}/v1/${JOB}/data/sw-front" | jq -r '.data.data | to_entries[] | "\(.key)=\"\(.value|gsub("\\\\";"\\\\") | gsub("\""; "\\\""))\""' >> .env