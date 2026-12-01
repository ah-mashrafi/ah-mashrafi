# ahmashrafi.com

A static portfolio. Serve this directory from the site root. The homepage and
links directory can also be opened directly from disk. GitHub project loading
requires a connection unless the browser has a cached list.

- `index.html`, `style.css`, and `script.js` are the homepage.
- `links/` is the searchable directory. Edit `links/links.js` to update profiles.
- `shared/global.css` contains the shared colors, font stacks, and cursor.
- `404.html` is the error page for a host configured to serve it on missing URLs.

## Updating the portfolio

The homepage automatically showcases up to three eligible public repositories
from the GitHub account in `script.js`. Unfilled showcase slots are labeled
“Project coming soon.” The Projects section links to the full GitHub list.

`my-photo.png` is the original portrait. The homepage uses two smaller JPEG
copies, `my-photo-704.jpg` and `my-photo.jpg`. The full-size JPEG also
serves as the social preview. When replacing the portrait, update both JPEGs
and the image dimensions and description in `index.html` as needed.
