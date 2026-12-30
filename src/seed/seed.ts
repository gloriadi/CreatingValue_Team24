// The seed: puts the Studio 24 example content into a new site's database, so the site has real
// pages and images to show from its very first day.
//
// It adds the example content ONCE PER DATABASE. After a run that finished without an error, it notes
// that in the database (one row in a small table of its own: src/seed/exampleFlag.ts). Every later run
// reads that note first and adds nothing (src/seed/run.ts):
// - each production build (scripts/build.mjs) then prints "SEED: skipped (the example content was
//   added before; your editors' changes are kept)";
// - `npm run seed` on your own computer does the same.
// So whatever editors change or delete in /admin stays that way: nothing comes back after a deploy.
// A preview database is a copy of production, note included, so it is never seeded again either.
//
// `npm run seed -- --again` adds back only the example records that are missing (it looks for each
// one: pages by slug, images by file name). It never overwrites
// a record that exists, because an editor may have changed it, and the note stays.
//
// The first editor account (from FIRST_ADMIN_EMAIL and FIRST_ADMIN_PASSWORD) is a separate step that
// runs first, on every run: it is created only when no editor exists yet (src/seed/run.ts).
//
// It creates no clinic, no time slots and no bookings: a later exercise in the course asks you to add
// the clinic yourself in /admin.
//
// To replace the example with your own content:
// - before your first deploy: change the facts in src/content/campus-cycle.ts and the page texts
//   below; after it, edit the records in /admin instead (the seed does not run again);
// - each photo is listed in IMAGES (the photo itself goes in src/seed/images, with its source in
//   SOURCES.md there);
// - to start from an empty site, set ADD_EXAMPLE_CONTENT to false before your first deploy: the first
//   editor is still created. After it, delete the example records in /admin (they do not come back).
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { CollectionSlug, Payload, Where } from 'payload'
import { CAMPUS_CYCLE, MADE_UP_DATA_NOTICE } from '../content/campus-cycle'
import { PlainError } from '../lib/plainError'
import { richText } from './richText'

// true: a new site starts with the Studio 24 example. Set it to false before your first deploy to
// start from an empty site (only the first editor is created) and add your own content in /admin. After
// your first deploy, changing it changes nothing: delete the example records in /admin instead (they
// do not come back).
export const ADD_EXAMPLE_CONTENT = true

// The photos live next to this file, in src/seed/images (their sources and licences: SOURCES.md there).
const IMAGES_FOLDER = fileURLToPath(new URL('./images/', import.meta.url))

// The alt text describes each photo for people who cannot see it (a screen reader reads it out), so it
// says what is in the picture, not just "a photo".
const IMAGES = [
  {
    filename: 'studio24-store.png',
    alt: 'Interior of a clothing boutique with clothing racks, folded jeans and natural light.',
  },
] as const

export const PAGES = [
  {
    title: 'Studio 24',
    slug: 'home',
    intro:
      'Discover our collection of everyday fashion. Find clothes that match your style and reserve your favourite items for collection in store.',
  },
  {
    title: 'About Studio 24',
    slug: 'about',
    intro: 'Get to know our store and discover a simpler way to shop.',
    body: richText([
      {
        paragraph:
          'Studio 24 is a fictional clothing store focused on everyday fashion. Our aim is to offer a simple and convenient shopping experience.',
      },
      { heading: 'Our collection' },
      {
        paragraph:
          'Our collection focuses on versatile clothing for different styles and occasions.',
      },
      { heading: 'Click & Collect' },
      {
        paragraph:
          'Customers will be able to reserve their favourite items online and collect them at our physical store without paying online.',
      },
      { heading: 'Where to find us' },
      {
        paragraph: [
          'See the ',
          { text: 'Contact page', url: '/contact' },
          ' for our location and contact information.',
        ],
      },
      { heading: 'Photo credits' },
      {
        paragraph:
          'The Studio 24 store image was generated using AI for this university project.',
      },
    ]),
  },
  {
    title: 'Contact',
    slug: 'contact',
    intro: 'Have questions about our products or Click & Collect service?',
    body: richText([
      {
        paragraph:
          'There is no contact form on this site. Our contact details are for demonstration purposes only.',
      },
      {
        paragraph:
          'Studio 24 is a fictional clothing store created for a university project. The email address is for demonstration purposes only and does not receive messages.',
      },
    ]),
  },
  {
    title: 'Privacy',
    slug: 'privacy',
    intro:
      'Information about the data stored on our website, how it is used and who can access it.',
    body: richText([
      { heading: 'What the reservation form saves' },
      {
        paragraph:
          'When you make a collection reservation, the website saves your name, e-mail address, selected collection time and any additional notes you provide. This information is used to manage your reservation.',
      },
      { heading: 'Who can see it' },
      {
        paragraph:
          "Only the website's editors, who log in to /admin. If you have an account on this website, you can also see your own reservations after logging in.",
      },
      { heading: 'How long it is kept' },
      {
        paragraph: 'Until an editor deletes it.',
      },
      { heading: 'Stopping spam' },
      {
        paragraph:
          'When you submit a form, the website stores a scrambled code made from your IP address for one hour to prevent too many requests. The IP address itself is not stored.',
      },
      { heading: 'Cookies' },
      {
        paragraph:
          'The website uses cookies for people who log in, such as administrators, to keep them logged in and remember their administration panel preferences.',
      },
      { heading: 'A practice project' },
      {
        paragraph:
          'Studio 24 is a fictional clothing store created for a university project.',
      },
      { paragraph: MADE_UP_DATA_NOTICE },
    ]),
  },
]

// On Vercel, uploaded images must go to a Vercel Blob store: the build machine's own disk is thrown away
// after the build. Without the store's token there is nowhere to keep them.
export const NO_BLOB_STORE_MESSAGE =
  'Images cannot be stored: this Vercel project has no Blob store connected. In Vercel: Storage → Create Storage → Blob (Public), connect it to Production only, with its read-write token (Settings → Environment Variables then lists BLOB_READ_WRITE_TOKEN), then Redeploy.'

export type SeedResult = { created: number; skipped: number }

// Is `stored` the file `wanted`, perhaps under a number Payload added? When a file with the same name
// is already in the upload folder, Payload saves the new one as clinic-tools-1.jpg (then -2, …),
// and that is still the clinic photo.
function sameImage(stored: string | null | undefined, wanted: string): boolean {
  if (!stored) return false
  const { name, ext } = path.parse(wanted)
  const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`^${escape(name)}(-\\d+)?${escape(ext)}$`, 'i').test(stored)
}

/**
 * Adds the Studio 24 example content that is missing, and leaves everything that exists alone.
 * Returns how many records it created and how many it found already there.
 *
 * `env` is where it looks for VERCEL and BLOB_READ_WRITE_TOKEN (normally process.env; a test can pass
 * its own).
 */
export async function seed(
  payload: Payload,
  { env = process.env }: { env?: Record<string, string | undefined> } = {},
): Promise<SeedResult> {
  const result: SeedResult = { created: 0, skipped: 0 }

  // overrideAccess: true - the seed is the site's own code, run by the build or by you, not a request
  // from a user. The access rules (only editors may create content) are for requests; here there is no
  // logged-in editor to check, so the seed is allowed to create content directly.
  async function findOne(collection: CollectionSlug, where: Where) {
    const found = await payload.find({
      collection,
      where,
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    return found.docs[0] as { id: number | string } | undefined
  }

  // Creates a record only when `existing` is missing. Returns its id either way, so a later record
  // could link to it.
  async function keepOrCreate(
    existing: { id: number | string } | undefined,
    create: () => Promise<{ id: number }>,
  ) {
    if (existing) {
      result.skipped += 1
      return Number(existing.id)
    }
    const record = await create()
    result.created += 1
    return record.id
  }

  // 1. Which images are there already? Found by their base name (see sameImage).
  const existingImages = new Map<string, { id: number | string }>()
  for (const image of IMAGES) {
    const { name } = path.parse(image.filename)
    const candidates = await payload.find({
      collection: 'media',
      where: { filename: { contains: name } },
      limit: 100,
      depth: 0,
      overrideAccess: true,
    })
    const found = candidates.docs.find((media) => sameImage(media.filename, image.filename))
    if (found) existingImages.set(image.filename, found)
  }

  // Before creating anything: on Vercel, an image can only be stored in a Blob store. Stop now, with
  // nothing created, so the next deploy (with the store connected) starts cleanly.
  const uploadsImages = existingImages.size < IMAGES.length
  if (uploadsImages && env.VERCEL && !env.BLOB_READ_WRITE_TOKEN)
    throw new PlainError(NO_BLOB_STORE_MESSAGE)

  // 2. The images.
  const imageIds = new Map<string, number>()
  for (const image of IMAGES) {
    const id = await keepOrCreate(existingImages.get(image.filename), () =>
      payload.create({
        collection: 'media',
        data: { alt: image.alt },
        filePath: path.join(IMAGES_FOLDER, image.filename),
        overrideAccess: true,
      }),
    )
    imageIds.set(image.filename, id)
  }

  // 3. The pages.
  for (const page of PAGES) {
    await keepOrCreate(await findOne('pages', { slug: { equals: page.slug } }), () =>
      payload.create({ collection: 'pages', data: page, overrideAccess: true }),
    )
  }

  // 4. The Site facts: the facts several pages show, kept in one place. A global always "exists" (it
  // reads as empty until it is first saved), so an empty pricing rule means it was never filled in.
  const facts = await payload.findGlobal({ slug: 'site-facts', depth: 0, overrideAccess: true })
  if (facts.pricingRule) {
    result.skipped += 1
  } else {
    await payload.updateGlobal({
      slug: 'site-facts',
      data: { pricingRule: CAMPUS_CYCLE.pricingRule, place: CAMPUS_CYCLE.place, email: CAMPUS_CYCLE.email },
      overrideAccess: true,
    })
    result.created += 1
  }

  return result
}
