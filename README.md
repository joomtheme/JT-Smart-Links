# JT Smart Links

Joomla 6.2 system plugin by [JoomTheme](https://joomtheme.com). First test build: 0.1.0. Support: support@joomtheme.com.

Install the ZIP through System → Install → Extensions, then enable **System - JT Smart Links** in System → Manage → Plugins. Hover a link, or activate its adjacent arrow button (keyboard/touch). Original links retain their destination and normal click behavior. The popup offers full URL, new-tab and clipboard actions. HTTPS is required for the Clipboard API in most browsers.

Defaults: external links only, frontend only, body scope, navigation/header/footer/button/form/editor exclusions, 180 ms delay, automatic OS color scheme, remote favicons disabled. Enable remote favicons to request `/favicon.ico` directly from HTTPS destinations (visitor IP is visible to that destination; no referrer). Invalid CSS selectors fall back to body or no custom exclusion. Use `data-jt-smartlinks-ignore` to opt out a subtree. Dynamic links are scanned automatically. No external libraries or additional Bootstrap assets are loaded. Administrator settings use native Joomla XML fields.

Target: Joomla 6.2.2; actual CMS and template testing required. No update server configured. GPL-2.0-or-later; see LICENSE.

References: https://manual.joomla.org/docs/building-extensions/plugins/basic-content-plugin/ and https://manual.joomla.org/docs/general-concepts/web-asset-manager/.
