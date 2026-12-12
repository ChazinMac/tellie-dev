# Tellie on Homebrew

`Casks/tellie.rb` installs the Tellie app with `brew install --cask`. It passes `brew style` with no offenses.

## Can it go in the official homebrew/cask?

Not yet. Everything about the app itself qualifies, and one rule does not:

- **Fine today:** closed-source and paid apps are allowed ("a free version that works indefinitely with optional paid features is eligible"); the DMG comes straight from tellieapp.com with no login; it is signed and notarized; it has a versioned URL and a Sparkle appcast, so `livecheck` and `auto_updates true` work.
- **The blocker is notability.** Homebrew's Package Acceptance Policy wants "public interest beyond its author". For a submission by the author, the bar is 90 forks, 90 watchers or 225 stars on the app's canonical repository. Tellie's app source is not public, and this repo (the developer tools) has 2 stars. Without a public repo, an author's submission "is not automatically rejected, but its author must provide evidence of notability in the pull request" (independent press, a verifiable user base), and new submissions "may be held to a higher standard".
- **Likely outcome if submitted now:** closed or held for notability. Homebrew also asks AI-assisted pull requests to say so, and allows a non-maintainer one open AI-assisted PR at a time.

**When to revisit:** once there is independent coverage to cite (press reviews, roundups, a big Product Hunt or r/macapps showing), or once users file requests for a cask. A submission by a user, not the author, is held to the lower bar.

## What works now: our own tap

Homebrew's own docs point software that does not meet the official bar to a third-party tap. With a public repo named `ChazinMac/homebrew-tap` holding `Casks/tellie.rb`, anyone can run:

```bash
brew install --cask chazinmac/tap/tellie
```

That is one command, it auto-updates through Sparkle like the DMG does, and `brew upgrade` picks up new versions once the cask is bumped. Link it from the site as `https://tellieapp.com/?via=mkt-brew`.

## Each release

Bump `version` and `sha256` in the tap's `Casks/tellie.rb`:

```bash
shasum -a 256 Tellie-<version>.dmg
```

(`auto_updates true` means existing installs update themselves through Sparkle either way; the bump matters for new installs.)
