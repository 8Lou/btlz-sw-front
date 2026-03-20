# CLAUDE.md

## Создание Merge Request в GitLab

Для создания MR использовать `glab`:

```bash
glab mr create \
  --source-branch <ветка> \
  --target-branch dev \
  --title "[<тип>/XXXXXXXX]: краткое описание" \
  --description "https://btlz.kaiten.ru/XXXXXXXX

Описание на русском..." \
  --no-editor
```

### Правила:

- **Название** — префикс `[<тип>/XXXXXXXX]:` где `<тип>` берётся из названия ветки (`feat`, `fix`, `hotfix`, `chore` и т.д.), затем краткое описание на английском
- **Описание** — ссылка на задачу в Kaiten (`https://btlz.kaiten.ru/<номер>`), затем краткое описание по-русски что было сделано
- **Соавторство** — не указывать
- **Target branch** — `dev`
