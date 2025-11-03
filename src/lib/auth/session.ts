import { getServerSession } from "next-auth";

import type { Role } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";

import { authConfig } from "./config";

export const getServerAuthSession = () => getServerSession(authConfig);

export const getCurrentUser = async () => {
  const session = await getServerAuthSession();
  if (!session?.user?.id) {
    return null;
  }

  return prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      name: true,
      image: true,
      role: true,
    },
  });
};

export const userHasRole = (userRole: Role | undefined, allowed: Role[]) =>
  Boolean(userRole && allowed.includes(userRole));
