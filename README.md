# Blog Garden 🌱

Remember Farmville? FarmTown? Those glorious years of watering virtual crops and pestering your friends for fertilizer? Blog Garden is a love letter to that era — except instead of growing corn, you're growing your **blog tags**.

Every tag you've ever written becomes a plant. Write about something once and it's a tiny seedling. Write about it obsessively and it blooms into a sunflower. Tags that appear together in the same posts grow vines between them. It's your entire writing life, rendered as a retro farming paradise.

**Live demo →**

![Blog Garden demo](demo.gif)

Works with **Jekyll, DEV.to, Ghost, WordPress**, and any custom data source.

## What it does

Your blog's tag vocabulary becomes a garden you can explore. Hover over any plant to reveal its connections — tags that co-occur in the same posts. Click to dig deeper. The garden works with your blog data via a lightweight adapter, or runs on built-in demo data right out of the box with no configuration.

**Plant size reflects post count** — a tag you've written about 30 times becomes a sunflower; a tag you used once is a tiny seedling poking out of the soil.

## Run locally

No build step — just open `index.html` in a browser:

```bash
npx serve .
# → open http://localhost:3000
```

By default the garden loads with demo data. To connect your blog:

### DEV.to

```html
<!-- Add before script.js -->
<script>
  window.BLOG_GARDEN_SOURCE = { type: 'devto', username: 'yourhandle' };
</script>
<script src="adapters/devto.js"></script>
```

### Ghost

```html
<script>
  window.BLOG_GARDEN_SOURCE = {
    type:   'ghost',
    url:    'https://yourblog.ghost.io',
    apiKey: 'your_content_api_key',
  };
</script>
<script src="adapters/ghost.js"></script>
```

### WordPress

```html
<script>
  window.BLOG_GARDEN_SOURCE = {
    type: 'wordpress',
    url:  'https://yourblog.com',
  };
</script>
<script src="adapters/wordpress.js"></script>
```

### Jekyll

See [`index.html`](index.html) — it uses Liquid templating to inject your tags at build time. No adapter needed.

### Custom data

Pass any array directly:

```js
window.BLOG_GARDEN_DATA = [
  { name: 'javascript', count: 12, related: ['css', 'react'] },
  { name: 'css',        count: 8,  related: ['javascript'] },
  // ...
];
```

## Controls

| Action | How |
|--------|-----|
| Pan | Click and drag |
| Zoom | Scroll wheel (zooms toward cursor) |
| Inspect tag | Click any plant |
| Show connections | Hover any plant |
| Water plants | 💧 button — costs 10 coins, animates the garden |
| Harvest | 🌾 button — earn coins from mature plants |

## Options

Set these before loading `script.js`:

```js
window.BLOG_GARDEN_MAX_TAGS = 50;    // max tags to show (default: 50, sorted by post count)
window.BLOG_GARDEN_BACK_URL = '/';   // "Back" button destination (set null to hide it)
```

## Built with

- Vanilla JS — no framework, no build step
- CSS animations for plant growth and sparkle effects
- Emoji as plant sprites (no image assets needed)

## License

MIT
