# Suggested Maintainer's Workflow

How to iterate on this kit without breaking the demo. Applies equally if you forked this repo.

### Branches

`main` is the starter kit and the live demo, and its Tugboat Base Preview must stay demo-ready. Never commit to it directly. Branch from `main` for everything:

- **Minor changes** (README, core update): a short-lived branch. PR, merge, delete.
- **Major work** (trying out new demo features): a long-lived branch such as `lms`. Merge `main` into it regularly, and merge it back when it's ready.

```shell
git switch main && git pull
git switch -c <topic>
ddev snapshot restore demo-ready   # or the branch's own baseline snapshot
```

Open a PR to `main` and merge with a **merge commit**, not squash, so individual commits survive. A PR preview clones `main`'s database, so a new dump only appears after the merge and a refresh of the Base Preview.

Early tags mark the pre-LMS Drupal baseline. To take the project in a different direction without starting over, branch from one: `git checkout -b new-direction 0.03`.

### When to use which install path

| Path | Use when | Notes |
| :--- | :--- | :--- |
| `gunzip -c .tugboat/database.sql.gz \| ddev import-db` | Fast local start; Tugboat previews; demo reset | Includes users, courses, enrollments. |
| `ddev drush site:install --existing-config -y` | Verifying config integrity; rebuilding after config changes | Config only — no content, no users. Run the user script and content import after. |
| `ddev drush recipe recipes/lms_demo_kit` | Adding LMS to a site that already exists | Additive; never deletes existing config. Test against vanilla `standard`. |
| `ddev snapshot restore <name>` | Resetting between local demo runs | Fastest of all; local only. |

### Daily iteration (on a topic branch, local)

```shell
ddev snapshot --name=before-experiment   # before risky work

# work: make changes in the UI...

ddev drush config:export -y              # capture config as you go
git add config/sync/<files you changed>  # specific paths, never `git add .`
git commit -m "..."

ddev snapshot restore before-experiment  # bail out if needed
```

Then push. A PR preview builds on every push; a branch preview doesn't, so refresh it:

```shell
git push
tugboat refresh <branch preview id>
```

The database is the working copy; `config/sync/` is the source of truth. Export early, commit small, one logical change per commit. Content (courses, users, enrollments) is not config — it lives only in the database until captured by the refresh ritual.

**Match the database to the branch before exporting.** `config:export` writes whatever the database holds, so exporting against a database built for another branch drags that branch's config in. Restore `demo-ready` on `main`, or the branch's own baseline on a long-lived one.

**Adding or updating modules:**

```shell
ddev composer require drupal/<module>      # or: ddev composer update drupal/<module>
ddev drush cr                              # Drupal won't see re-installed module code until caches rebuild
ddev drush updb -y
# enable the module in the UI if it's new
ddev drush config:export -y
git add composer.json composer.lock config/sync/<files>
```

Always export after `updb`. Updates often add new config keys; if `config/sync` doesn't have them, every Tugboat build runs `updb` and then `config:import` deletes them again.

### Merging into `main`

1. Open a PR to `main` on GitHub and merge with a **merge commit**.
2. Refresh the Base Preview: `tugboat refresh 6a5130b4ade5ea818708743e`. Check a course page.
3. On a long-lived branch, bring `main` back in (this also takes in any urgent fix):

   ```shell
   git switch <branch> && git merge origin/main
   ```

4. If it's a milestone, see [Tagging a milestone](#tagging-a-milestone).

### Refresh ritual

When the demo-ready state changes, refresh the derived artifacts together:

```shell
# 1. Config
ddev drush config:export -y

# 2. Sanitize, then dump db to .tugboat directory
ddev drush user:information --uid=1          # check for real email/password
ddev drush user:password admin "$(openssl rand -base64 32)"   # random, never the demo password
ddev drush sql:query "TRUNCATE sessions;"    # clear live sessions (see note)
ddev drush sql:dump --structure-tables-list='cache*,history,search_*,sessions,watchdog,key_value_expire' | gzip > .tugboat/database.sql.gz

# 3. Snapshot the new baseline
ddev snapshot --name=demo-ready

# 4. Commit
git add config/sync .tugboat/database.sql.gz
git commit -m "Refresh demo baseline: <what changed>"
```

The dump keeps the schema of the transient tables (cache*, history, search_*, sessions, watchdog, key_value_expire) but drops their rows. They're named outright because `--structure-tables-key=common` is ignored without a `drush/drush.yml`, which this repo lacks.

Recipe `content/` is not part of this ritual — it carries a minimal starter set, revised deliberately and rarely, not as a side effect of demo iteration.

### Which artifact updates when

| Changed | Update | Notes |
| :--- | :--- | :--- |
| Site config | `config/sync/` via `config:export`, commit | Every time |
| Demo course content, FillPDF form | `.tugboat/database.sql.gz` via refresh ritual | Recipe content stays frozen |
| Demo users / roster | `scripts/create-demo-users.sh` and re-dump DB | Script is source of truth for credentials; copy it to `recipes/lms_demo_kit/scripts/` too |
| Modules/themes | `composer.json` + `composer.lock`; `cr`, `updb`, then export config | See "Adding or updating modules" |
| Patches | `composer.json` `extra.patches`, then `ddev composer patches-relock` | Commit `patches.lock.json` too — composer-patches applies from the lock, not `composer.json` |
| Course packages | `assets/courses/*.zip` | The `.yml` files must sit at the zip root; Finder's Compress nests them in a folder and the import fails |
| Recipe (config or content) | `recipes/lms_demo_kit/`; re-test against clean install | See below |

### Recipe maintenance

The recipe must apply cleanly to a vanilla site, not just this repo. After any recipe change:

```shell
ddev snapshot --name=before-recipe-test
ddev drush site:install standard -y
ddev drush recipe /var/www/html/recipes/lms_demo_kit
./scripts/create-demo-users.sh
# verify, then restore:
ddev snapshot restore before-recipe-test
```

Recipe config is sanitized — no `uuid:`, no `_core:` blocks. Strip them again when copying fresh files from `config/sync/`.

Recipe work happens in `recipes/lms_demo_kit/` on any branch. Once it reaches `main`, see [Releasing the recipe](#releasing-the-recipe).

### Releasing the recipe

The recipe is published from its own repo, `git@git.drupal.org:project/lms_demo_kit.git`. Clone it once, beside this one.

1. In the clone, branch from `1.0.x`. Copy in `recipe.yml` and `config/`, and remove any config files deleted here. Edit `composer.json` and `README.md` by hand; they differ from this repo's.
2. Commit, push the branch, and merge its merge request into `1.0.x` on drupalcode.org with a merge commit.
3. On the [project page](https://www.drupal.org/project/lms_demo_kit), choose **Add new release**, pick the `1.0.x` branch, and add release notes. d.o creates the tag.
4. Add a changelog row naming the new version (see below).

### Tagging a milestone

1. On a short branch from `main`, add a row at the top of the [changelog](changelog.md) and merge it.
2. Tag the merge commit with an annotated tag, matching the earlier ones, and push it:

   ```shell
   git tag -a 0.11 <merge-commit> -m "<the changelog row's text>"
   git push origin 0.11
   ```

The changelog row links to the tag, so it 404s until the push.

### Tugboat

Previews import `.tugboat/database.sql.gz` during `update` — see [tugboat.md](tugboat.md), including the Gotchas on stale previews.

- Every build runs `composer install`, `updb`, and `config:import`, so code and config changes reach a preview with a plain **refresh**. Only demo-content changes need a new dump.
- **Refresh** and **Rebuild** both re-import the dump (`update`) and then run the build, so any demo activity is reset. Refresh restores the last build snapshot first; Rebuild re-runs `init` too.

### Testing a fresh clone alongside your working copy

```shell
# In a fresh directory
git clone https://github.com/markf3lton/drupal-lms-demo-kit.git lms-test
cd lms-test

# To avoid ddev name conflicts, change the name of the project
ddev config --project-name=lms-test

ddev start
ddev composer install

# Seeded demo database (fastest path)
gunzip -c .tugboat/database.sql.gz | ddev import-db
ddev drush cr

ddev drush uli
ddev launch
```
