import { copyFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { PasswordHasher } from '@nestjs/authentication';
import { CommentEntity } from '../comments/comment.entity.js';
import { PostLikeEntity } from '../posts/post-like.entity.js';
import { PostEntity } from '../posts/post.entity.js';
import { uploadsDir } from '../posts/thumbnail-storage.js';
import { UserEntity } from '../users/user.entity.js';
import dataSource from './data-source.js';
import {
  seedComments,
  seedPassword,
  seedPosts,
  seedUsers,
} from './seed-data.js';

// Fills a development database with sample posts: `pnpm db:seed`.
// The ids are fixed and existing rows are skipped, so it can run again.

if (process.env.NODE_ENV === 'production') {
  throw new Error(
    'The seed has users with a known password: never run it in production',
  );
}

// Relative to apps/api, like the uploads folder.
const imagesDir = 'seed/images';
const images = [
  'ui-1.png',
  'ui-2.jpg',
  'ui-3.jpg',
  'ui-4.jpg',
  'ui-5.jpg',
  'ui-6.jpg',
];
const hour = 60 * 60 * 1000;

/** A valid UUID v4 that is always the same for a given kind and number. */
const seedId = (kind: number, number: number) =>
  `5eed000${kind}-0000-4000-8000-${String(number).padStart(12, '0')}`;

/** One post in four has no image, to show the placeholder. */
const imageOf = (index: number) =>
  index % 4 === 3
    ? null
    : images[(index - Math.floor(index / 4)) % images.length];

const passwordHash = await new PasswordHasher().hash(seedPassword);
const now = Date.now();
const postDate = (index: number) => now - (index * 9 + 3) * hour;

const users = seedUsers.map((user, index) => ({
  ...user,
  id: seedId(1, index),
  email: `${user.username}@example.com`,
  passwordHash,
}));

const posts = seedPosts.map((post, index) => {
  const id = seedId(2, index);
  const image = imageOf(index);
  return {
    ...post,
    id,
    authorId: users[index % users.length].id,
    // One copy per post: replacing a thumbnail deletes the previous file.
    thumbnailFile: image && `${id}${extname(image)}`,
    createdAt: new Date(postDate(index)),
  };
});

const likes = posts.flatMap((post, index) =>
  users
    .slice(0, (index * 7) % (users.length + 1))
    .map((user) => ({ postId: post.id, userId: user.id })),
);

const comments = posts.flatMap((post, index) =>
  Array.from({ length: (index * 5) % 4 }, (_, number) => ({
    id: seedId(3, index * 10 + number),
    postId: post.id,
    authorId: users[(index + number + 1) % users.length].id,
    body: seedComments[(index + number) % seedComments.length],
    createdAt: new Date(postDate(index) + (number + 1) * 0.5 * hour),
  })),
);

await dataSource.initialize();
try {
  await dataSource.runMigrations();

  const target = uploadsDir(process.env.UPLOADS_DIR);
  await mkdir(target, { recursive: true });
  for (const [index, { thumbnailFile }] of posts.entries()) {
    const image = imageOf(index);
    if (image && thumbnailFile) {
      await copyFile(join(imagesDir, image), join(target, thumbnailFile));
    }
  }

  await dataSource.transaction(async (manager) => {
    for (const [entity, rows] of [
      [UserEntity, users],
      [PostEntity, posts],
      [PostLikeEntity, likes],
      [CommentEntity, comments],
    ] as const) {
      await manager
        .createQueryBuilder()
        .insert()
        .into<object>(entity)
        .values([...rows])
        .orIgnore()
        .execute();
    }
  });
  console.log(
    `Seeded ${users.length} users and ${posts.length} posts. Sign in with ${users[0].email} / ${seedPassword}`,
  );
} finally {
  await dataSource.destroy();
}
