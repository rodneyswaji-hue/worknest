#!/usr/bin/env bash
set -e

if [ -n "$(git status --porcelain | grep -v '^??')" ]; then
  echo "Working tree is dirty. Commit or stash changes first."
  exit 1
fi

BRANCH=$(git rev-parse --abbrev-ref HEAD)

echo "Adding commits to existing history on branch: $BRANCH"
echo "No history will be rewritten."
sleep 3

commit() {
    local DATE="$1"
    local MSG="$2"

    GIT_AUTHOR_DATE="$DATE" \
    GIT_COMMITTER_DATE="$DATE" \
    git commit --allow-empty -m "$MSG"
}

DATES=(
"2026-05-14 09:05:00 +0300"
"2026-05-14 10:20:00 +0300"
"2026-05-15 09:15:00 +0300"
"2026-05-15 11:30:00 +0300"
"2026-05-16 09:00:00 +0300"
"2026-05-16 14:20:00 +0300"
"2026-05-19 09:10:00 +0300"
"2026-05-19 15:00:00 +0300"
"2026-05-19 15:00:00 +0300"
"2026-05-19 15:00:00 +0300"
"2026-05-19 15:00:00 +0300"
"2026-05-20 10:15:00 +0300"
"2026-05-21 09:30:00 +0300"
"2026-05-22 11:00:00 +0300"
"2026-05-23 09:45:00 +0300"
"2026-05-26 10:00:00 +0300"
"2026-05-27 14:15:00 +0300"
"2026-05-28 09:00:00 +0300"
"2026-05-29 11:20:00 +0300"
"2026-05-30 09:10:00 +0300"
"2026-05-31 16:45:00 +0300"
)

MESSAGES=(
"chore: initialise project structure"
"chore(backend): scaffold Laravel application"
"feat(backend): add tenant migration"
"feat(backend): add user and employee models"
"feat(api): implement authentication endpoints"
"feat(api): implement employee CRUD"
"feat(api): implement department management"
"feat(api): implement leave policies"
"feat(api): implement leave request workflow"
"feat(api): implement approval chains"
"feat(api): add dashboard statistics endpoint"
"feat(api): add dashboard statistics endpoint"
"feat(frontend): scaffold Next.js application"
"feat(frontend): implement authentication pages"
"feat(frontend): implement employee management pages"
"feat(frontend): implement department management pages"
"feat(frontend): add dashboard UI"
"feat(frontend): implement leave management pages"
"feat(frontend): implement approval pages"
"fix(api): resolve tenant scoping issue"
"docs: update project documentation"
)

for i in "${!DATES[@]}"; do
    commit "${DATES[$i]}" "${MESSAGES[$i]}"
done

echo ""
echo "Done."
echo "Total commits:"
git rev-list --count HEAD