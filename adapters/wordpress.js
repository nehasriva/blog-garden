/**
 * BlogGarden — WordPress adapter
 *
 * Fetches tags from any WordPress site using the built-in REST API.
 * Works on WordPress.com and self-hosted WordPress with REST API enabled
 * (enabled by default since WordPress 4.7).
 *
 * Usage:
 *   1. Include this script before script.js in your HTML
 *   2. Configure:
 *        window.BLOG_GARDEN_SOURCE = {
 *          type: 'wordpress',
 *          url:  'https://yourblog.com',   // no trailing slash
 *        };
 *
 * Note: The WP REST API must be publicly accessible (not blocked by auth plugins).
 */

(function () {
    var source = window.BLOG_GARDEN_SOURCE;
    if (!source || source.type !== 'wordpress' || !source.url) return;

    // Fetch all tags (paginated) — WP REST API returns max 100 per page
    function fetchPage(page, accumulated) {
        var url = source.url +
            '/wp-json/wp/v2/tags?per_page=100&page=' + page + '&orderby=count&order=desc';

        return fetch(url)
            .then(function (res) {
                if (res.status === 400) return accumulated; // no more pages
                if (!res.ok) throw new Error('WordPress API error: ' + res.status);

                var total = parseInt(res.headers.get('X-WP-TotalPages') || '1', 10);

                return res.json().then(function (tags) {
                    var all = accumulated.concat(tags);
                    return page < total ? fetchPage(page + 1, all) : all;
                });
            });
    }

    fetchPage(1, [])
        .then(function (tags) {
            window.BLOG_GARDEN_DATA = tags.map(function (t) {
                return {
                    name:        t.name,
                    slug:        t.slug,
                    count:       t.count || 0,
                    description: t.description || '',
                    related:     [],  // WP REST API doesn't expose co-occurrence
                };
            });
        })
        .catch(function (err) {
            console.warn('[BlogGarden] WordPress adapter error:', err.message);
        });
})();
