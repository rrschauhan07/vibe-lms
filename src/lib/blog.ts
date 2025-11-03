import { PostStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";

export const getPublishedPosts = () =>
  prisma.post.findMany({
    where: { status: PostStatus.PUBLISHED },
    include: {
      tags: {
        select: {
          tag: {
            select: {
              name: true,
              slug: true,
            },
          },
        },
      },
      author: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: { publishedAt: "desc" },
  });

export const getPostBySlug = (slug: string) =>
  prisma.post.findUnique({
    where: { slug },
    include: {
      tags: {
        select: {
          tag: {
            select: {
              name: true,
              slug: true,
            },
          },
        },
      },
      author: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
    },
  });

export const getAllTags = () =>
  prisma.tag.findMany({
    orderBy: { name: "asc" },
  });

export const getAdminPosts = () =>
  prisma.post.findMany({
    include: {
      tags: {
        select: {
          tag: true,
        },
      },
      author: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
