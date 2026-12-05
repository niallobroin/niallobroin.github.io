import { getCollection } from 'astro:content';
import { BLOG_ENABLED } from '../config';

/** Blog is visible in `astro dev` always; in production only when BLOG_ENABLED. */
export const blogVisible = () => import.meta.env.DEV || BLOG_ENABLED;

/** Published posts, newest first. In dev, drafts are included so you can preview them. */
export async function getPosts() {
  const posts = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
