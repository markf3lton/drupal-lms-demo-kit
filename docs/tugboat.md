# Tugboat Previews

[Tugboat](https://www.tugboatqa.com) builds a live, shareable preview site for every pull request. With the Tugboat URL, you can try a full Drupal LMS demo without installing anything.

This page covers only what's specific to this kit. For everything else refer to Tugboat's [documentation](https://docs.tugboatqa.com/):

- [Connecting a GitHub repo](https://docs.tugboatqa.com/setting-up-tugboat/connect-with-your-provider/)
- [Starter configs, including Drupal](https://docs.tugboatqa.com/starter-configs/)
- [config.yml reference](https://docs.tugboatqa.com/setting-up-services/)

## Setup

1. Create a [Tugboat](https://www.tugboatqa.com/) account.
2. Create a Tugboat project and connect it to your GitHub repo. Tugboat reads `.tugboat/config.yml` from your repo.
3. Set the `main` branch to be the Base Preview so that your PRs clone from it and build quickly.

## How the config works

The build is defined in [`.tugboat/config.yml`](../.tugboat/config.yml), with Tugboat's database credentials in [`.tugboat/settings.tugboat.php`](../.tugboat/settings.tugboat.php).

Three steps are worth noting. `init` runs once, when the preview's containers are first created. `build` and `update` both run on every Refresh. `build` brings code and config up to date: `composer install`, `updatedb`, `config:import`. `update` drops any existing tables and imports `.tugboat/database.sql.gz`, so previews boot with demo users, courses, and rosters in place, and a Refresh (including the nightly base preview refresh) resets any demo activity.

User-uploaded files aren't in git, so `build` also restores them. For example, the PDF certificate template is copied from `assets/certificates/`. The demo course references its images by path, so `build` copies `file/*.png` from `assets/courses/demo_phishing.zip`.

## Command line

The [Tugboat CLI](https://docs.tugboatqa.com/tugboat-cli/) (`brew install tugboatqa/tugboat/tugboat-cli`) enables you to work directly with previews.

### List available previews

The first column is the preview ID:

```shell
tugboat ls previews
```

```text
   Project: 6a51309cade5ea8187087322 - LMS Demo
      Repository: 6a51309dade5ea8187087328 - markf3lton/drupal-lms-demo-kit

         Preview ID                 OPTS     Status       Size      Name
         ------------------------  --------  -----------  --------  ------------
         6a5130b4ade5ea818708743e    ⚓️       ready          2.53GB  main
           https://main-tygknmd1g7emlvtb1h4mkfu5nt8ii5hl.tugboatqa.com
```

The anchor marks the Base Preview.

### Open a shell

```shell
tugboat shell 6a5130b4ade5ea818708743e
```

### Run drush in the shell

From the repo root:

```shell
vendor/bin/drush status
```

### Log in as user 1

Maintainer only.

```shell
vendor/bin/drush uli --uri="$TUGBOAT_DEFAULT_SERVICE_URL"
```

### Refresh a preview

Changes made in the preview database are lost when you run `refresh`.

```shell
tugboat refresh 6aebcd14f3375230f31467d4
```

## Gotchas

**Stale database.** A preview, or the Base Preview, built before the seeded-database setup can fail `config:import` with a site-UUID mismatch. Fix: a full **Rebuild**, not a retry.

**Rebuilding `main`.** Rebuild `main` first and wait until it's ready. If Tugboat says "is a base preview to N other previews", delete those previews first.
