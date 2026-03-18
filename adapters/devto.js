/**
 * BlogGarden — DEV.to adapter
 *
 * Fetches your published articles from the DEV.to public API and converts
 * the tags into BlogGarden format. No API key required for public data.
 *
 * Usage:
 *   1. Include this script before script.js in your HTML
 *   2. Set your username:
 *        window.BLOG_GARDEN_SOURCE = { type: 'devto', username: 'yourhandle' };
 *   3. Done — the garden auto-loads your tags on page load.
 */

(function () {
    var source = window.BLOG_GARDEN_SOURCE;
    if (!source || source.type !== 'devto' || !source.username) return;

    var username = source.username;
    var apiUrl   = 'https://dev.to/api/articles?username=' + username + '&per_page=1000';

    fetch(apiUrl)
        .then(function (res) {
            if (!res.ok) throw new Error('DEV.to API error: ' + res.status);
            return res.json();
        })
        .then(function (articles) {
            // Count how many articles use each tag
            var tagCounts  = {};
            var tagCooccur = {};  // tag → set of co-occurring tags

            articles.forEach(function (article) {
                var tags = article.tag_list || [];
                tags.forEach(function (tag) {
                    tagCounts[tag]  = (tagCounts[tag] || 0) + 1;
                    tagCooccur[tag] = tagCooccur[tag] || new Set();
                    tags.forEach(function (other) {
                        if (other !== tag) tagCooccur[tag].add(other);
                    });
                });
            });

            // Normalize to BlogGarden format
            window.BLOG_GARDEN_DATA = Object.keys(tagCounts).map(function (tag) {
                return {
                    name:    tag,
                    count:   tagCounts[tag],
                    related: Array.from(tagCooccur[tag] || []).slice(0, 5),
                };
            });
        })
        .catch(function (err) {
            console.warn('[BlogGarden] DEV.to adapter error:', err.message);
            // Falls back to demo data automatically (no window.BLOG_GARDEN_DATA set)
        });
})();
