# Project Interlock

The Next.js application in `app/` serves the 2027 pilot website and the interest-list API. The Node.js server renders the pages and serves images from `public/` and locally bundled fonts. The five legacy HTML pages at the repository root continue to serve the GitHub Pages site.

## Hostinger deployment

Import `ericdjenkins/Project-Interlockv2`, branch `main`, as a **Node.js Web App**. Use the Next.js preset, the repository root, npm, and Node 22.13+ or 24. Install with `npm ci`, build with `npm run build`, and start with `npm start`. The server uses Hostinger's `PORT` when supplied. The Next.js build output is `.next`.

Create a MySQL database in hPanel. Set `DB_USER`, `DB_PASSWORD`, and `DB_NAME` in the app's runtime environment. Use the full database name and username, including the Hostinger account prefix. `DB_HOST` and `DB_PORT` default to `127.0.0.1` and `3306`. See [Hostinger's MySQL setup](https://www.hostinger.com/support/connecting-a-hostinger-mysql-database-to-a-node-js-application/).

From the app directory with those variables available, run `npm run db:migrate`. For a local or SSH shell, you can copy `.env.example` to `.env.local` and set the values there. Keep credentials outside Git. The pages can build and load before database setup. The interest form saves submissions once the schema and runtime credentials are in place.

### Carry over the existing interest list

1. Pause writes to the old interest form before the final export. Keep the new form closed to submissions until the import finishes.
2. In the environment that manages the old D1 database, export the `interest_submissions` table with its schema. Store the dump privately because it contains contact information.

   ```sh
   npx wrangler d1 export <database-name> --remote --table interest_submissions --output /secure/path/interest.d1-export.sql
   ```

3. Run the MySQL schema migration above, then import the trusted SQL export into the empty destination table from a shell that can reach MySQL.

   ```sh
   npm run db:import-d1 -- /secure/path/interest.d1-export.sql
   ```

4. Compare the imported count with the source count. Verify a test submission on the staging URL before routing public traffic to the Hostinger app. Keep the source database available through cutover verification.

The import preserves the IDs and UTC timestamps in a single transaction and stops if the destination table already has rows. Keep the dump outside the repository and public web directories.

## Local development and verification

Run `npm ci` and `npm run dev`. To exercise the persistence path locally, configure a MySQL or MariaDB database, run `npm run db:migrate`, and use the interest form at `/get-involved`.

Run `npm test` to build the production app and verify its pages, links, redirects, assets, and interest API responses. After changing the table definitions in `db/schema.ts`, use `npm run db:generate` to create a migration.
