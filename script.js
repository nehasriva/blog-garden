/**
 * BlogGarden
 * Visualize your blog tags as an interactive growing garden.
 *
 * Usage (Jekyll): injects window.BLOG_GARDEN_DATA via Liquid template in index.html
 * Usage (standalone): loads an adapter from adapters/ that sets window.BLOG_GARDEN_DATA,
 *   or falls back to built-in demo data automatically.
 *
 * https://github.com/nehasrivastava/blog-garden
 */

// ─── Tag metadata ─────────────────────────────────────────────────────────────
// Maps well-known tag names to emoji + color. Unknown tags get defaults.

const TAG_METADATA = {
    'javascript':       { emoji: '⚡', color: '#F7DF1E' },
    'css':              { emoji: '🎨', color: '#1572B6' },
    'html':             { emoji: '📄', color: '#E34F26' },
    'web-development':  { emoji: '🌐', color: '#4169E1' },
    'responsive-design':{ emoji: '📱', color: '#FF6B35' },
    'react':            { emoji: '⚛️', color: '#61DAFB' },
    'nodejs':           { emoji: '🟢', color: '#339933' },
    'python':           { emoji: '🐍', color: '#3776AB' },
    'design':           { emoji: '🖌️', color: '#E91E63' },
    'ux':               { emoji: '✏️', color: '#FF5722' },
    'learning':         { emoji: '📚', color: '#28A745' },
    'career':           { emoji: '💼', color: '#6C757D' },
    'productivity':     { emoji: '⚡', color: '#FF8C00' },
    'performance':      { emoji: '🚀', color: '#E91E63' },
    'testing':          { emoji: '🧪', color: '#4CAF50' },
    'tools':            { emoji: '🔧', color: '#795548' },
    'frontend':         { emoji: '💻', color: '#FF5722' },
    'backend':          { emoji: '🔧', color: '#607D8B' },
    'mobile':           { emoji: '📱', color: '#9C27B0' },
    'art':              { emoji: '🎨', color: '#E91E63' },
    'writing':          { emoji: '✍️', color: '#795548' },
    'music':            { emoji: '🎵', color: '#9C27B0' },
    'data':             { emoji: '📊', color: '#2196F3' },
    'ai':               { emoji: '🤖', color: '#607D8B' },
    'open-source':      { emoji: '🌍', color: '#28A745' },
};

// ─── Demo data ────────────────────────────────────────────────────────────────
// Used when no data source is configured. Rich enough to make the garden interesting.

const DEMO_TAGS = [
    { name: 'javascript',        count: 14, related: ['css', 'web-development', 'react'] },
    { name: 'css',               count: 9,  related: ['javascript', 'design', 'responsive-design'] },
    { name: 'web-development',   count: 11, related: ['javascript', 'css', 'performance'] },
    { name: 'react',             count: 7,  related: ['javascript', 'frontend'] },
    { name: 'design',            count: 8,  related: ['css', 'ux', 'art'] },
    { name: 'ux',                count: 5,  related: ['design', 'responsive-design'] },
    { name: 'learning',          count: 6,  related: ['career', 'writing'] },
    { name: 'career',            count: 4,  related: ['learning', 'productivity'] },
    { name: 'productivity',      count: 3,  related: ['career', 'tools'] },
    { name: 'open-source',       count: 5,  related: ['javascript', 'tools'] },
    { name: 'performance',       count: 3,  related: ['web-development', 'frontend'] },
    { name: 'writing',           count: 4,  related: ['learning', 'career'] },
    { name: 'tools',             count: 2,  related: ['productivity', 'backend'] },
    { name: 'python',            count: 2,  related: ['data', 'backend'] },
    { name: 'data',              count: 1,  related: ['python'] },
    { name: 'ai',                count: 1,  related: ['python', 'data'] },
];

// ─── Normalize raw tag input to internal format ────────────────────────────────

function normalizeTags(rawTags) {
    const tagData = {};

    rawTags.forEach(function(tag) {
        const key = (tag.name || tag.slug || '')
            .toLowerCase()
            .replace(/\s+/g, '-');

        if (!key) return;

        const meta = TAG_METADATA[key] || {
            emoji: '🌱',
            color: '#28A745',
        };

        const count = tag.count || tag.posts || tag.articles || 0;

        tagData[key] = {
            name:        tag.name || key,
            emoji:       tag.emoji || meta.emoji,
            color:       tag.color || meta.color,
            description: tag.description || 'A topic that grows with every post.',
            count:       count,
            connections: (tag.related || []).map(function(r) {
                return r.toLowerCase().replace(/\s+/g, '-');
            }),
            stage: count >= 5 ? 'mature' : (count >= 2 ? 'growing' : 'seedling'),
        };
    });

    return tagData;
}

// ─── State ────────────────────────────────────────────────────────────────────

var state = {
    tagData:       {},
    coins:         150,
    experience:    42,
    level:         3,
    selectedPlant: null,
    plantPositions: [],
    zoom:  { current: 0.8, min: 0.5, max: 2 },
    pan:   { x: 0, y: 0 },
    drag:  { active: false, lastX: 0, lastY: 0 },
    viewport: null,
    backUrl: '/play/',
};

// ─── Notifications (replaces alert()) ─────────────────────────────────────────

function showNotification(message, type) {
    var existing = document.querySelector('.garden-toast');
    if (existing) existing.remove();

    var toast = document.createElement('div');
    toast.className = 'garden-toast' + (type === 'error' ? ' error' : '');
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(function() { toast.remove(); }, 3000);
}

// ─── Garden initialization ────────────────────────────────────────────────────

function initializeGarden() {
    var container = document.getElementById('plants-container');
    var connectionsContainer = document.getElementById('connections-container');

    container.innerHTML = '';
    connectionsContainer.innerHTML = '';
    state.plantPositions = [];

    // Sort by count descending so rank 0 = most-used tag
    var sortedKeys = Object.keys(state.tagData).sort(function(a, b) {
        return state.tagData[b].count - state.tagData[a].count;
    });
    var total = sortedKeys.length;

    sortedKeys.forEach(function(tagName, rank) {
        var tag = state.tagData[tagName];
        var position = generatePlantPosition(rank);
        state.plantPositions.push({ tag: tagName, x: position.x, y: position.y });

        var plant = createPlantElement(tagName, tag, position, rank, total);
        container.appendChild(plant);
    });

    setTimeout(createConnections, 500);

    setTimeout(function() {
        document.querySelectorAll('.tag-plant').forEach(function(plant) {
            plant.classList.add('growing');
        });
    }, 1000);
}

function generatePlantPosition(index) {
    var W = 1200, H = 800, margin = 80;
    var pos, attempts = 0;

    do {
        pos = {
            x: margin + Math.random() * (W - 2 * margin),
            y: margin + Math.random() * (H - 2 * margin),
        };
        attempts++;
    } while (attempts < 50 && isTooClose(pos));

    return pos;
}

function isTooClose(newPos) {
    var minDist = 120;
    return state.plantPositions.some(function(existing) {
        var dx = existing.x - newPos.x;
        var dy = existing.y - newPos.y;
        return Math.sqrt(dx * dx + dy * dy) < minDist;
    });
}

// Returns font sizes based on post count — bigger tags get bigger plants
function plantSize(count) {
    if (count >= 20) return { sprite: '4.2rem', label: '0.95rem' };
    if (count >= 10) return { sprite: '3.2rem', label: '0.85rem' };
    if (count >= 5)  return { sprite: '2.5rem', label: '0.8rem'  };
    if (count >= 2)  return { sprite: '1.8rem', label: '0.72rem' };
    return                  { sprite: '1.2rem', label: '0.65rem' };
}

// Stable hash so the same tag always gets the same plant variety
function hashCode(str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) {
        h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
    }
    return Math.abs(h);
}

// Pick a plant emoji based on rank within the visible set (not absolute count).
// This guarantees the same garden distribution regardless of the dataset —
// whether tags have counts of 1–10 or 10–500.
//
// For 50 tags the breakdown is roughly:
//   🌻  ×1   — the single most-used tag, the garden's centrepiece
//   🌹🌷🌺 ×4  — top 10%, proper flowers
//   🌸🌼  ×8  — top 10–25%, blossoms
//   🌿☘️  ×12 — top 25–50%, leafy plants
//   🌱🪴  ×25 — bottom 50%, seedlings — the green bulk of the garden
function plantEmoji(tagName, rank, total) {
    var h    = hashCode(tagName);
    var pct  = rank / Math.max(total - 1, 1);   // 0 = #1 tag, 1 = last tag

    if (rank === 0)   return '🌻';
    if (pct < 0.10)   return ['🌹', '🌷', '🌺'][h % 3];
    if (pct < 0.25)   return ['🌸', '🌼'][h % 2];
    if (pct < 0.50)   return ['🌿', '🌿', '☘️', '🌿'][h % 4];
    return h % 5 === 0 ? '🪴' : '🌱';
}

function createPlantElement(tagName, tag, position, rank, total) {
    var size = plantSize(tag.count);

    var plant = document.createElement('div');
    plant.className = 'tag-plant';
    plant.style.left = position.x + 'px';
    plant.style.top  = position.y + 'px';
    plant.dataset.tag = tagName;

    plant.innerHTML =
        '<span class="plant-sprite" style="font-size:' + size.sprite + '">' + plantEmoji(tagName, rank, total) + '</span>' +
        '<span class="plant-label"  style="font-size:' + size.label  + '">' + (tag.name || tagName)  + '</span>';

    plant.addEventListener('click', function(e) {
        e.stopPropagation();
        selectPlant(tagName, tag);
    });

    plant.addEventListener('touchend', function(e) {
        e.stopPropagation();
        e.preventDefault();
        selectPlant(tagName, tag);
    });

    // Hover: show this plant's connections, hide on leave (unless selected)
    plant.addEventListener('mouseenter', function() {
        showConnectionsFor(tagName);
    });

    plant.addEventListener('mouseleave', function() {
        if (state.selectedPlant !== tagName) {
            if (state.selectedPlant) {
                showConnectionsFor(state.selectedPlant);
            } else {
                hideAllConnections();
            }
        }
    });

    return plant;
}

// ─── Connections ──────────────────────────────────────────────────────────────

function createConnections() {
    var container = document.getElementById('connections-container');

    state.plantPositions.forEach(function(p1) {
        var tag = state.tagData[p1.tag];
        (tag.connections || []).forEach(function(connName) {
            var p2 = state.plantPositions.find(function(p) { return p.tag === connName; });
            if (p2) container.appendChild(createConnectionLine(p1, p2));
        });
    });
}

function createConnectionLine(p1, p2) {
    var dx = p2.x - p1.x;
    var dy = p2.y - p1.y;
    var length = Math.sqrt(dx * dx + dy * dy);
    var angle  = Math.atan2(dy, dx) * (180 / Math.PI);

    var line = document.createElement('div');
    line.className       = 'connection-line';
    line.dataset.from    = p1.tag;
    line.dataset.to      = p2.tag;
    line.style.left      = (p1.x + 40) + 'px';
    line.style.top       = (p1.y + 50) + 'px';
    line.style.width     = length + 'px';
    line.style.transform = 'rotate(' + angle + 'deg)';

    return line;
}

function showConnectionsFor(tagName) {
    document.querySelectorAll('.connection-line').forEach(function(line) {
        var isConnected = line.dataset.from === tagName || line.dataset.to === tagName;
        line.classList.toggle('visible', isConnected);
    });
}

function hideAllConnections() {
    document.querySelectorAll('.connection-line').forEach(function(line) {
        line.classList.remove('visible');
    });
}

// ─── Plant selection ──────────────────────────────────────────────────────────

function selectPlant(tagName, tag) {
    state.selectedPlant = tagName;

    document.querySelectorAll('.tag-plant').forEach(function(p) {
        var isSelected = p.dataset.tag === tagName;
        p.style.transform = isSelected ? 'scale(1.2)' : 'scale(1)';
        p.style.zIndex    = isSelected ? '25' : '10';
    });

    showConnectionsFor(tagName);

    var connections = (tag.connections || []).map(function(conn) {
        return '<span class="connection-tag">' + conn + '</span>';
    }).join('');

    document.getElementById('tag-info').innerHTML =
        '<div class="tag-details">' +
            '<h4>' + (tag.emoji || '🌱') + ' ' + (tag.name || tagName) + '</h4>' +
            '<p><strong>Growth stage:</strong> ' + tag.stage + '</p>' +
            '<p><strong>Posts:</strong> ' + tag.count + '</p>' +
            '<p><strong>About:</strong> ' + tag.description + '</p>' +
            (connections
                ? '<div class="tag-connections"><strong>Connected to:</strong><br>' + connections + '</div>'
                : '') +
        '</div>';

    createSparkleEffect(tagName);
}

function createSparkleEffect(tagName) {
    var plant     = document.querySelector('[data-tag="' + tagName + '"]');
    var plantRect = plant.getBoundingClientRect();
    var fieldRect = document.getElementById('garden-field').getBoundingClientRect();

    for (var i = 0; i < 5; i++) {
        (function(delay) {
            setTimeout(function() {
                var sparkle = document.createElement('div');
                sparkle.className = 'sparkle-effect';
                sparkle.textContent = '✨';
                sparkle.style.left = (plantRect.left - fieldRect.left + Math.random() * 80) + 'px';
                sparkle.style.top  = (plantRect.top  - fieldRect.top  + Math.random() * 80) + 'px';
                document.getElementById('garden-field').appendChild(sparkle);
                setTimeout(function() { sparkle.remove(); }, 1000);
            }, delay);
        })(i * 100);
    }
}

// ─── Game actions ─────────────────────────────────────────────────────────────

function waterPlants() {
    if (state.coins < 10) {
        showNotification('Not enough coins! Need 10 💰 to water.', 'error');
        return;
    }
    state.coins      -= 10;
    state.experience += 5;
    updateStats();

    document.querySelectorAll('.tag-plant').forEach(function(plant) {
        plant.classList.add('watered');
        setTimeout(function() { plant.classList.remove('watered'); }, 1000);
    });

    for (var i = 0; i < 20; i++) {
        (function(delay) {
            setTimeout(function() {
                var drop = document.createElement('div');
                drop.textContent = '💧';
                drop.style.position  = 'absolute';
                drop.style.left      = Math.random() * 700 + 'px';
                drop.style.top       = Math.random() * 400 + 'px';
                drop.style.fontSize  = '1.5rem';
                drop.style.animation = 'sparkle 2s ease-out forwards';
                drop.style.zIndex    = '30';
                document.getElementById('garden-field').appendChild(drop);
                setTimeout(function() { drop.remove(); }, 2000);
            }, delay);
        })(i * 50);
    }
}

function harvestCrops() {
    var harvested = 0;

    document.querySelectorAll('[data-tag]').forEach(function(el) {
        var tag = state.tagData[el.dataset.tag];
        if (tag && tag.stage === 'mature') {
            el.classList.add('harvested');
            harvested++;
        }
    });

    if (harvested > 0) {
        state.coins      += harvested * 25;
        state.experience += harvested * 10;
        updateStats();
        showNotification('Harvested ' + harvested + ' mature plants! +' + (harvested * 25) + ' 💰');
        setTimeout(function() {
            document.querySelectorAll('.tag-plant').forEach(function(p) {
                p.classList.remove('harvested');
            });
        }, 500);
    } else {
        showNotification('No mature plants to harvest yet. Keep watering! 💧', 'error');
    }
}

function plantSeeds() {
    if (state.coins < 50) {
        showNotification('Need 50 💰 to plant seeds.', 'error');
        return;
    }
    state.coins      -= 50;
    state.experience += 15;
    updateStats();

    var seedlings = Object.keys(state.tagData).filter(function(t) {
        return state.tagData[t].stage === 'seedling';
    });

    if (seedlings.length > 0) {
        var pick = seedlings[Math.floor(Math.random() * seedlings.length)];
        state.tagData[pick].stage = 'growing';
        showNotification('🌿 ' + (state.tagData[pick].name || pick) + ' is growing!');
        setTimeout(initializeGarden, 800);
    } else {
        showNotification('All seeds are already growing!');
    }
}

function updateStats() {
    document.getElementById('coins').textContent     = state.coins;
    document.getElementById('experience').textContent = state.experience;

    var newLevel = Math.floor(state.experience / 50) + 1;
    if (newLevel > state.level) {
        state.level  = newLevel;
        state.coins += 100;
        showNotification('🎉 Level ' + state.level + '! Bonus: 100 💰');
    }
    document.getElementById('level').textContent = state.level;
}

// ─── Pan + zoom ────────────────────────────────────────────────────────────────

function applyViewport() {
    if (!state.viewport) return;
    state.viewport.style.transform =
        'translate(' + state.pan.x + 'px, ' + state.pan.y + 'px) scale(' + state.zoom.current + ')';
}

// Zoom toward an anchor point (in field-element coordinates).
// Keeps whatever is under (anchorX, anchorY) visually fixed while scaling.
function zoomToward(factor, anchorX, anchorY) {
    var oldZoom = state.zoom.current;
    var newZoom = Math.min(state.zoom.max, Math.max(state.zoom.min, oldZoom * factor));
    if (newZoom === oldZoom) return;

    var ratio = newZoom / oldZoom;
    state.pan.x = anchorX - (anchorX - state.pan.x) * ratio;
    state.pan.y = anchorY - (anchorY - state.pan.y) * ratio;
    state.zoom.current = newZoom;
    applyViewport();
}

function zoomIn() {
    var field = document.getElementById('garden-field');
    var r = field.getBoundingClientRect();
    zoomToward(1.4, r.width / 2, r.height / 2);
}

function zoomOut() {
    var field = document.getElementById('garden-field');
    var r = field.getBoundingClientRect();
    zoomToward(1 / 1.4, r.width / 2, r.height / 2);
}

function initializePanZoom() {
    var field = document.getElementById('garden-field');
    state.viewport = document.getElementById('garden-viewport');

    applyViewport();

    // Mouse drag
    field.addEventListener('mousedown', function(e) {
        state.drag.active = true;
        state.drag.lastX  = e.clientX;
        state.drag.lastY  = e.clientY;
        e.preventDefault();
    });

    document.addEventListener('mousemove', function(e) {
        if (!state.drag.active) return;
        state.pan.x += e.clientX - state.drag.lastX;
        state.pan.y += e.clientY - state.drag.lastY;
        state.drag.lastX = e.clientX;
        state.drag.lastY = e.clientY;
        applyViewport();
        e.preventDefault();
    });

    document.addEventListener('mouseup', function() {
        state.drag.active = false;
    });

    // Touch pan + pinch-to-zoom
    var touchStart = { x: 0, y: 0, dist: 0, zoom: 1, time: 0, moved: false };

    field.addEventListener('touchstart', function(e) {
        touchStart.time  = Date.now();
        touchStart.moved = false;

        if (e.touches.length === 1) {
            state.drag.active = true;
            touchStart.x = e.touches[0].clientX;
            touchStart.y = e.touches[0].clientY;
        } else if (e.touches.length === 2) {
            state.drag.active = false;
            var t1 = e.touches[0], t2 = e.touches[1];
            touchStart.dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
            touchStart.zoom = state.zoom.current;
            e.preventDefault();
        }
    });

    field.addEventListener('touchmove', function(e) {
        touchStart.moved = true;

        if (e.touches.length === 1 && state.drag.active) {
            var dx = e.touches[0].clientX - touchStart.x;
            var dy = e.touches[0].clientY - touchStart.y;
            if (Math.hypot(dx, dy) > 5) {
                state.pan.x  += dx;
                state.pan.y  += dy;
                touchStart.x  = e.touches[0].clientX;
                touchStart.y  = e.touches[0].clientY;
                applyViewport();
                e.preventDefault();
            }
        } else if (e.touches.length === 2) {
            var t1 = e.touches[0], t2 = e.touches[1];
            var dist  = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
            state.zoom.current = Math.min(state.zoom.max,
                Math.max(state.zoom.min, touchStart.zoom * (dist / touchStart.dist)));
            applyViewport();
            e.preventDefault();
        }
    });

    field.addEventListener('touchend', function(e) {
        if (e.touches.length === 0) {
            if (touchStart.moved) e.preventDefault();
            state.drag.active = false;
        }
    });

    // Scroll = zoom toward cursor; Shift+scroll = pan
    field.addEventListener('wheel', function(e) {
        e.preventDefault();
        if (e.shiftKey) {
            // Shift+scroll pans horizontally
            state.pan.x -= e.deltaY;
            applyViewport();
        } else {
            var rect   = field.getBoundingClientRect();
            var mouseX = e.clientX - rect.left;
            var mouseY = e.clientY - rect.top;
            var factor = e.deltaY > 0 ? 0.85 : 1.18;
            zoomToward(factor, mouseX, mouseY);
        }
    }, { passive: false });
}

// ─── Ambient effects ──────────────────────────────────────────────────────────

function startAmbientEffects() {
    // Random plant wobble
    setInterval(function() {
        var plants = document.querySelectorAll('.tag-plant');
        var pick   = plants[Math.floor(Math.random() * plants.length)];
        if (pick && Math.random() < 0.3) {
            pick.style.animation = 'growing 1s ease-in-out';
            setTimeout(function() { pick.style.animation = ''; }, 1000);
        }
    }, 5000);

    // Roaming critters
    var critters = ['🦋', '🐝', '🐛', '🌸', '🍃'];
    setInterval(function() {
        var el = document.createElement('div');
        el.textContent = critters[Math.floor(Math.random() * critters.length)];
        el.style.position  = 'absolute';
        el.style.left      = Math.random() * 700 + 'px';
        el.style.top       = Math.random() * 400 + 'px';
        el.style.fontSize  = '1.2rem';
        el.style.animation = 'decoration-bob 3s ease-in-out forwards';
        el.style.zIndex    = '20';
        document.getElementById('garden-field').appendChild(el);
        setTimeout(function() { el.remove(); }, 3000);
    }, 10000);
}

// ─── Bootstrap ────────────────────────────────────────────────────────────────

function bindButtons(backUrl) {
    document.getElementById('water-plants').addEventListener('click', waterPlants);
    document.getElementById('harvest-crops').addEventListener('click', harvestCrops);
    document.getElementById('plant-seeds').addEventListener('click', plantSeeds);
    document.getElementById('zoom-in').addEventListener('click', zoomIn);
    document.getElementById('zoom-out').addEventListener('click', zoomOut);

    var backBtn = document.getElementById('back-to-play');
    if (backBtn) {
        if (backUrl) {
            backBtn.addEventListener('click', function() { window.location.href = backUrl; });
        } else {
            // Standalone mode: hide the back button
            backBtn.style.display = 'none';
        }
    }
}

function launch() {
    var rawTags = window.BLOG_GARDEN_DATA || DEMO_TAGS;
    var maxTags = window.BLOG_GARDEN_MAX_TAGS || 50;

    // Sort by post count descending, drop one-offs beyond the cap
    rawTags = rawTags
        .slice()
        .sort(function(a, b) {
            return (b.count || b.posts || 0) - (a.count || a.posts || 0);
        })
        .slice(0, maxTags);

    state.tagData = normalizeTags(rawTags);
    state.backUrl = window.BLOG_GARDEN_BACK_URL || '/play/';
    initializeGarden();
    initializePanZoom();
    bindButtons(state.backUrl);
    startAmbientEffects();
}

document.addEventListener('DOMContentLoaded', function() {
    if (window.BLOG_GARDEN_SOURCE) {
        // Launch immediately with whatever data exists (Jekyll tags or demo),
        // then re-render once the adapter fetch completes.
        var snapshot = window.BLOG_GARDEN_DATA;
        launch();

        var waited = 0;
        var poll = setInterval(function() {
            waited += 100;
            var fresh = window.BLOG_GARDEN_DATA;
            if ((fresh && fresh !== snapshot) || waited >= 8000) {
                clearInterval(poll);
                if (fresh && fresh !== snapshot) {
                    // Adapter returned new data — re-render the garden
                    launch();
                }
            }
        }, 200);
    } else {
        launch();
    }
});
