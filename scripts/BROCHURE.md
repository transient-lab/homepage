# Publish the MixLab brochure

The public download endpoint is `/api/downloads/mixlab`. Keep this address when
you change storage providers. The endpoint preserves download tracking and
returns the attachment as `MixLab-Product-Brochure-KO.pdf`.

Publish only a reviewed PDF. Draft rendering does not publish a document.

## Google Drive source

1. Upload the approved PDF to the company Drive folder.
2. Set that file's general access to **Anyone with the link**, with Viewer access.
3. Confirm that viewers can download the file.
4. Verify the file in a browser that is not signed in to Google.
5. Set `MIXLAB_BROCHURE_DRIVE_FILE_ID` to the raw file ID in the website environment.
6. Deploy the reviewed website change after the user authorizes deployment.
7. Verify the public download endpoint without Google authentication.

The environment variable selects one file. Replace that file's contents to keep
its ID, or update the variable when publishing a different file. Do not expose
the company folder or other documents. Workspace policy can prevent public sharing.

When the Drive variable is set, Drive is the only source. The endpoint returns
503 for failed requests, timeouts, and non-PDF responses, including Google login
or confirmation pages. It does not present an older Blob version as the latest
brochure. Drive can impose download limits. Verify anonymous downloads before
switching production traffic.

## Existing Blob source

Leave `MIXLAB_BROCHURE_DRIVE_FILE_ID` unset to keep the existing Blob behavior.

1. Confirm the final PDF at the explicit input path `<approved-brochure.pdf>`.
2. Run `npm run brochure:publish -- --dry-run <approved-brochure.pdf>`.
3. Obtain approval to publish the file.
4. Run `npm run brochure:publish -- <approved-brochure.pdf>`.

The website and publisher must use the same `BLOB_READ_WRITE_TOKEN`. Store the
token only in environment variables. The publisher also reads `.env.local`.
Each release creates a new file. The API selects the latest release without a
website deployment. Previous releases remain stored. Before the first release,
the API uses `public/downloads/mixlab-product-ko.pdf`. A Blob lookup failure
returns 503. Download responses disable caching.

## Validation

Run `node --test tests/brochure-download.test.mjs` for source selection and error
handling. Run the TypeScript check before review. Local tests do not confirm
Drive sharing, provider download acceptance, or production deployment.
