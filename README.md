# 🎁 Wrapt — a gift that unfolds like a story

**Live demo:** https://wrapt-regalo.vercel.app

Wrapt turns memories into a story you can gift: one photo and one song for every
year (or moment), heartfelt captions, stats that make you smile, and a finale
that gets people teary. It plays like an Instagram story — tap, swipe, music on.

> **The origin story.** This started as a one-off gift for my daughter's 18th
> birthday: a hand-built "Wrapped of her life", from her first photo to today.
> She cried (the good kind). Friends asked for one. So I turned it into a
> product — in about a week, building in public, with
> [Claude Code](https://claude.com/claude-code) as my pair programmer.
> I'm a CPO by trade: this repo is what "PM who ships" looks like in practice.

## What it does

- **Occasion themes** — birthdays, anniversaries, friendships: each with its own
  palette, typography and motif (daisy / hearts / embrace), applied live.
- **Free-form moments** — any number of slides; each gets a photo or video, a
  big number, a label and a memory.
- **The right song** — type a title, the system resolves the actual track
  (iTunes Search API) with a 30s preview that follows the slides, with soft
  fade in/out so previews never feel chopped.
- **Top 5 of the heart** — auto-compiled from the songs in the story.
- **Publish → private link** — one tap creates a shareable link that opens on
  any phone, no app, no login for the recipient.

## Privacy by design (it ships with photos of real people)

- Photos are re-encoded client-side before upload → **EXIF/GPS stripped**.
- Gift links use **24-char crypto-random IDs** (~120 bits) — not guessable.
- Content lives on **EU storage (Frankfurt)**.
- Fonts are **self-hosted** — no Google Fonts CDN, no IP leakage to third parties.
- Stats & feedback endpoints are **key-gated, fail-closed**.
- Consent gates: one before any upload, one before publishing (link-sharing
  responsibility made explicit).

## Product method (the PM part)

This is a discovery build, not a polished SaaS:

- **Fake-door pricing** — €19 "pick your design" and €39 "lifetime" tiers are
  measured (👍 + optional email), not built. The €19 door also shows up
  in-flow right after publishing, where intent is highest.
- **Email-before-publish** — the real intent signal of the free tier.
- **A private one-page dashboard** tracks the funnel: demo opened → create
  clicked → published.
- Feedback loop: an in-product form (bug / observation / favourite feature /
  what's truly missing), read with the team (me).

## Stack

React 19 + Vite · Vercel serverless functions · Vercel Blob (EU) ·
iTunes Search API · no UI framework, just CSS.

```bash
npm install
npm run dev        # front-end only; /api/* needs `vercel dev` or a deploy
```

## Status

🧪 **Public beta.** Built and shipped in ~1 week. The roadmap is driven by the
fake-door numbers, not by my wishlist — that's the whole point.

---

*Made with care (and Claude Code) by [Elena Bianchini](https://github.com/ebianchini69).*
