import fs from 'node:fs';
import path from 'node:path';
import type { ImageMetadata } from 'astro';
import { marked } from 'marked';

const PHOTO_DIR = path.join(process.cwd(), 'src/photos');
const PHOTO_FILE = path.join(PHOTO_DIR, 'photos.md');

// Folders starting with "_" (e.g. src/photos/_unused) are ignored and never published.
const images = import.meta.glob<{ default: ImageMetadata }>([
  '/src/photos/**/*.{jpg,jpeg,JPG,JPEG,png,PNG,webp,WEBP,avif,gif}',
  '!/src/photos/_*/**',
]);

export interface Photo {
  title: string;
  file: string;
  image: ImageMetadata;
  captionHtml: string;
}

export interface Chapter {
  name: string;
  slug: string;
  isHome: boolean;
  photos: Photo[];
}

export const slugify = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Parse src/photos/photos.md into chapters. Re-read on every call so dev picks up edits. */
export async function loadChapters(): Promise<Chapter[]> {
  let src = fs.readFileSync(PHOTO_FILE, 'utf8').replace(/\r\n/g, '\n');

  let home: string | undefined;
  const fm = src.match(/^---\n([\s\S]*?)\n---\n/);
  if (fm) {
    home = fm[1].match(/^home:\s*(.+?)\s*$/m)?.[1];
    src = src.slice(fm[0].length);
  }
  src = src.replace(/<!--[\s\S]*?-->/g, '');

  const chapters: Chapter[] = [];
  let chapter: Chapter | undefined;
  let photo: { title: string; file?: string; lines: string[] } | undefined;

  const pending: Promise<void>[] = [];
  const flush = () => {
    if (!photo || !chapter) return;
    if (!photo.file) throw new Error(`photos.md: "${photo.title}" has no ![](image) line`);
    const key = '/src/photos/' + photo.file.replace(/^\.?\//, '');
    const load = images[key];
    if (!load) throw new Error(`photos.md: image not found: src/photos/${photo.file}`);
    const text = photo.lines.join('\n').trim();
    const entry: Photo = {
      title: photo.title,
      file: photo.file,
      image: undefined as unknown as ImageMetadata,
      captionHtml: text ? (marked.parse(text, { breaks: true, async: false }) as string) : '',
    };
    chapter.photos.push(entry);
    pending.push(load().then((m) => void (entry.image = m.default)));
    photo = undefined;
  };

  for (const line of src.split('\n')) {
    let m: RegExpMatchArray | null;
    if ((m = line.match(/^#\s+(.+?)\s*$/))) {
      flush();
      chapter = { name: m[1], slug: slugify(m[1]), isHome: false, photos: [] };
      chapters.push(chapter);
    } else if ((m = line.match(/^##\s+(.+?)\s*$/))) {
      flush();
      if (!chapter) throw new Error(`photos.md: "## ${m[1]}" appears before any "# Chapter"`);
      photo = { title: m[1], lines: [] };
    } else if (photo && !photo.file && (m = line.match(/^\s*!\[[^\]]*\]\(\s*<?([^>)]+?)>?\s*\)\s*$/))) {
      photo.file = m[1];
    } else if (photo) {
      photo.lines.push(line);
    }
  }
  flush();
  await Promise.all(pending);

  const homeChapter =
    (home && chapters.find((c) => c.name === home || c.slug === slugify(home))) || chapters[0];
  if (homeChapter) homeChapter.isHome = true;
  return chapters;
}
