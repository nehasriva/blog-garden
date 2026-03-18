/**
 * BlogGarden — Ghost adapter
 *
 * Fetches tags from a Ghost blog using the Content API.
 * Works with self-hosted Ghost and Ghost(Pro).
 *
 * Usage:
 *   1. In your Ghost admin: Settings → Integrations → Add custom integration
 *      Copy the "Content API Key" and your API URL.
 *   2. Include this script before script.js in your HTML
 *   3. Configure:
 *        window.BLOG_GARDEN_SOURCE = {
 *          type:   'ghost',
 *          url:    'https://yourblog.ghost.io',   // no trailing slash
 *          apiKey: 'your_content_api_key',
 *        };
 */

(function () {
    var source = window.BLOG_GARDEN_SOURCE;
    if (!source || source.type !== 'ghost' || !source.url || !source.apiKey) return;

    // Ghost Content API v5 endpoint for tags
    var apiUrl = source.url +
        '/ghost/api/content/tags/?key=' + source.apiKey +
        '&include=count.posts&limit=all';

    fetch(apiUrl)
        .then(function (res) {
            if (!res.ok) throw new Error('Ghost API error: ' + res.status);
            return res.json();
        })
        .then(function (data) {
            var tags = data.tags || [];

            window.BLOG_GARDEN_DATA = tags
                .filter(function (t) { return !t.name.startsWith('#'); }) // skip internal tags
                .map(function (t) {
                    return {
                        name:        t.name,
                        slug:        t.slug,
                        count:       (t.count && t.count.posts) || 0,
                        description: t.description || '',
                        related:     [],  // Ghost API doesn't expose co-occurrence; left empty
                    };
                });
        })
        .catch(function (err) {
            console.warn('[BlogGarden] Ghost adapter error:', err.message);
        });
})();
