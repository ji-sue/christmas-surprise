# Merry Christmas 🎁

A small interactive Christmas page made with three.js.

1. The page opens with "Merry Christmas" and a **Click me** button.
2. Clicking the button drops a 3D gift into the snow.
3. Clicking the gift pops the lid off and the picture inside rises out.

## Change the picture

Replace `assets/gift.png` with your own image (keep the name), or edit the `GIFT_IMAGE` line at the top of `main.js`. Any shape of image works.

## Put it on GitHub Pages

No build step. Upload everything in this folder to a repository, then in **Settings → Pages** choose **Deploy from a branch**, branch `main`, folder `/ (root)`.

## Run it on your computer

It needs a local web server (opening `index.html` by double-click will not load the 3D code):

```
npx serve .
```

three.js is included in `vendor/` (MIT licence, see `vendor/three-LICENSE.txt`).

Project and Built by Jaycee
