# Analytics

## Configuration

The site uses Umami Cloud for privacy-focused analytics. The production defaults are configured in `src/layouts/Layout.astro`:

- Script URL: `https://cloud.umami.is/script.js`
- Website ID: `089d048c-a81c-4e0b-8573-80696a869e39`

To migrate to another Umami website or a self-hosted instance, override both values in the build environment:

- `PUBLIC_UMAMI_SCRIPT_URL`: the complete tracker script URL supplied by the selected Umami instance.
- `PUBLIC_UMAMI_WEBSITE_ID`: the website ID supplied for `canaslan.com`.

The tracker is restricted to the exact `canaslan.com` hostname through Umami's `data-domains` setting, so localhost, `www`, and `workers.dev` previews do not enter production reporting. URL fragments are excluded, and supported Do Not Track preferences are respected. Search parameters are excluded except UTM campaign tags: a `umamiBeforeSend` hook in `Layout.astro` (wired up through `data-before-send`) keeps only `utm_source`, `utm_medium`, `utm_campaign`, `utm_term` and `utm_content` in the page URL and removes the search part of the referrer. Do not switch `data-exclude-search` back on: it strips UTM tags too, and campaign traffic then shows as Direct.

## Campaign links

Tag links posted elsewhere so Umami's UTM report shows where visitors came from. Use lowercase values:

| Where | Link |
| --- | --- |
| LinkedIn profile website | `https://canaslan.com/?utm_source=linkedin&utm_medium=profile` |
| LinkedIn Featured | `https://canaslan.com/?utm_source=linkedin&utm_medium=featured` |
| LinkedIn posts and comments | `https://canaslan.com/?utm_source=linkedin&utm_medium=post` |
| LinkedIn messages | `https://canaslan.com/?utm_source=linkedin&utm_medium=message` |
| GitHub profile website | `https://canaslan.com/?utm_source=github&utm_medium=profile` |
| GitHub profile README | `https://canaslan.com/?utm_source=github&utm_medium=readme` |
| GitHub repo website field | `https://canaslan.com/?utm_source=github&utm_medium=repo&utm_campaign=<repo-name>` |

Never put personal data in UTM values.

## Measurement plan

Umami automatically records production page views. Custom events use lowercase kebab-case names and contain only non-personal context:

| Event | Trigger | Properties |
| --- | --- | --- |
| `cv-open` | Open the CV PDF from Work | `location=work` |
| `contact-book-call` | Open the booking link from Contact | `location=contact` |
| `contact-email` | Open the email link from Contact | `location=contact` |
| `contact-linkedin` | Open LinkedIn from Contact | `location=contact` |
| `service-enquiry` | Start an email enquiry from a service page | `service=<slug>`, `duration=<minutes>` |
| `home-see-work` | Open Work from the home hero's "See my work" link | `location=home` |
| `nav-click` | Use a link in the site navigation (desktop sidebar or mobile menu), on any page | `destination=<link label, kebab-case; home for the door pill>`, `menu=desktop\|mobile` |

To see how home visitors move on, filter the Events view by URL `/`: `home-see-work` plus `nav-click` broken down by `destination` (for example `work` or `contact`).

Do not add names, email addresses, free-form message content, full mailto URLs, distinct IDs, or other personal data to event properties. Do not add query strings or fragments to analytics URLs.

## Production verification

After the apex site and Umami website are active:

1. Load one representative page and confirm one page view appears, without a duplicate request.
2. Trigger each event from its visible control and confirm the expected event name and allowed properties.
3. Confirm a `workers.dev` preview and localhost do not create production page views or events.
4. Check the browser network panel for tracker errors and record any ad-blocker limitation as expected client behavior.
5. Confirm the visitor-facing privacy wording remains accurate when the analytics configuration changes. The current disclosure is in `src/pages/colophon.astro`.

References:

- https://docs.umami.is/docs/add-a-website
- https://docs.umami.is/docs/collect-data
- https://docs.umami.is/docs/tracker-configuration
- https://docs.umami.is/docs/track-events
