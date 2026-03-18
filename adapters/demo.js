/**
 * BlogGarden — demo adapter
 *
 * A richer demo dataset than the script.js fallback.
 * Load this file in your standalone index.html if you want the garden
 * to start with a more interesting variety of tags.
 *
 * Usage: include this script before script.js, no configuration needed.
 */

window.BLOG_GARDEN_DATA = [
    { name: 'javascript',        count: 14, related: ['css', 'web-development', 'react', 'nodejs'],   description: 'The language that makes the web interactive.' },
    { name: 'css',               count: 9,  related: ['javascript', 'design', 'responsive-design'],   description: 'The art of making things look beautiful.' },
    { name: 'web-development',   count: 11, related: ['javascript', 'css', 'performance'],            description: 'Building experiences on the open web.' },
    { name: 'react',             count: 7,  related: ['javascript', 'frontend'],                      description: 'Component-driven UIs at scale.' },
    { name: 'design',            count: 8,  related: ['css', 'ux', 'art'],                            description: 'Where aesthetics meet function.' },
    { name: 'ux',                count: 5,  related: ['design', 'responsive-design'],                 description: 'Empathy encoded in interfaces.' },
    { name: 'learning',          count: 6,  related: ['career', 'writing'],                           description: 'The compounding interest of curiosity.' },
    { name: 'career',            count: 4,  related: ['learning', 'productivity'],                    description: 'Navigating the winding road of growth.' },
    { name: 'productivity',      count: 3,  related: ['career', 'tools'],                             description: 'Working smarter, not just harder.' },
    { name: 'open-source',       count: 5,  related: ['javascript', 'tools'],                         description: 'Software built in public, for everyone.' },
    { name: 'performance',       count: 3,  related: ['web-development', 'frontend'],                 description: 'Speed is a feature.' },
    { name: 'writing',           count: 4,  related: ['learning', 'career'],                          description: 'Thinking out loud, in public.' },
    { name: 'tools',             count: 2,  related: ['productivity', 'backend'],                     description: 'The craftsperson\'s workbench.' },
    { name: 'python',            count: 3,  related: ['data', 'backend', 'ai'],                       description: 'Readable code, powerful results.' },
    { name: 'data',              count: 2,  related: ['python', 'ai'],                                description: 'Finding stories in numbers.' },
    { name: 'ai',                count: 2,  related: ['python', 'data'],                              description: 'Teaching computers to think.' },
    { name: 'music',             count: 1,  related: ['art'],                                         description: 'Math you can feel.' },
    { name: 'art',               count: 2,  related: ['design', 'music'],                             description: 'Making things that didn\'t exist before.' },
    { name: 'nodejs',            count: 1,  related: ['javascript', 'backend'],                       description: 'JavaScript, set free from the browser.' },
    { name: 'frontend',          count: 1,  related: ['javascript', 'css', 'react'],                  description: 'Everything users see and touch.' },
];
