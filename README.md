# Vouch AFK Service

Vouch AFK Service is a yellow and charcoal, mobile-friendly single-page control center for GitHub Pages. Swipe horizontally between overview, accounts, chat/commands, automations, tutorial, and settings. The workflow excludes spawner actions and the `/afk` command or zone. The tutorial includes a silent, 25-second animated clip with captions and playback controls.

## Swipe areas

- Overview and connection status
- Account area with local preview profiles
- Chat console with `/home`, `/spawn`, `/warp`, `/help`, and free text
- Reconnect, macro library, and schedule preview
- Setup tutorial and login requirements
- Server profile and security status

The connection button, toggles, chat and Minecraft view are a frontend preview. Chat commands appear locally with a “not sent” label; they do not reach HugoSMP yet. The account list stores display names in the current browser only; it does not sign in to Minecraft. Official Microsoft/Minecraft sign-in and token exchange need a separate backend service, which must keep credentials server-side. Minecraft Services may also reject an unapproved app registration, even when Microsoft OAuth itself succeeds; see this [Microsoft Q&A report](https://learn.microsoft.com/en-us/answers/questions/5984225/minecraft-services-http-403-invalid-app-registrati). GitHub Pages hosts static files only, so it cannot run the persistent Minecraft client. The phone or tablet can control that client in the dashboard, but it cannot host this always-on service through the website.

## Publish on GitHub Pages

The workflow in `.github/workflows/pages.yml` publishes this folder when you push to `main`. In the repository, open **Settings → Pages** and choose **GitHub Actions** as the publishing source. GitHub documents this workflow-based publishing method in its [Pages setup guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
