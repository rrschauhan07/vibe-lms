import {
  CourseLevel,
  EnrollmentStatus,
  OrderStatus,
  PriceMode,
} from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";

export const getPublishedCourses = () =>
  prisma.course.findMany({
    where: { isPublished: true },
    select: {
      id: true,
      title: true,
      slug: true,
      summary: true,
      description: true,
      thumbnailUrl: true,
      level: true,
      publishedAt: true,
      modules: {
        select: {
          id: true,
          title: true,
          order: true,
          lessons: {
            select: {
              id: true,
              title: true,
              order: true,
              isPreview: true,
              duration: true,
              slug: true,
            },
            orderBy: { order: "asc" },
          },
        },
        orderBy: { order: "asc" },
      },
      price: {
        select: {
          amount: true,
          currency: true,
          mode: true,
          interval: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

export const getCourseBySlug = (slug: string) =>
  prisma.course.findUnique({
    where: { slug },
    include: {
      modules: {
        include: {
          lessons: {
            orderBy: { order: "asc" },
          },
        },
        orderBy: { order: "asc" },
      },
      price: true,
      orderItems: {
        include: {
          order: true,
        },
      },
      enrollments: {
        select: {
          userId: true,
          status: true,
        },
      },
    },
  });

export const getDashboardCourses = async (userId: string) => {
  const enrollments = await prisma.enrollment.findMany({
    where: {
      userId,
      status: {
        in: [EnrollmentStatus.ACTIVE, EnrollmentStatus.COMPLETED],
      },
    },
    include: {
      course: {
        select: {
          id: true,
          title: true,
          slug: true,
          thumbnailUrl: true,
        },
      },
      progress: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return enrollments.map((enrollment) => {
    const completedLessons = enrollment.progress.filter(
      (item) => item.completedAt !== null
    );
    const percentage =
      enrollment.progress.length === 0
        ? 0
        : Math.round((completedLessons.length / enrollment.progress.length) * 100);

    return {
      enrollmentId: enrollment.id,
      status: enrollment.status,
      course: enrollment.course,
      percentage,
    };
  });
};

export const getAdminCourseOverview = () =>
  prisma.course.findMany({
    include: {
      enrollments: true,
      price: true,
    },
    orderBy: { createdAt: "desc" },
  });

export const getEnrollmentWithProgress = (userId: string, courseSlug: string) =>
  prisma.enrollment.findFirst({
    where: {
      userId,
      course: {
        slug: courseSlug,
      },
    },
    include: {
      course: {
        include: {
          modules: {
            include: {
              lessons: {
                include: {
                  assets: true,
                },
                orderBy: { order: "asc" },
              },
            },
            orderBy: { order: "asc" },
          },
          price: true,
        },
      },
      progress: true,
    },
  });

export const getLessonForEnrollment = (enrollmentId: string, lessonSlug: string) =>
  prisma.lesson.findFirst({
    where: {
      slug: lessonSlug,
      module: {
        course: {
          enrollments: {
            some: {
              id: enrollmentId,
            },
          },
        },
      },
    },
    include: {
      module: {
        include: {
          course: {
            include: {
              modules: {
                include: {
                  lessons: {
                    orderBy: { order: "asc" },
                  },
                },
                orderBy: { order: "asc" },
              },
              price: true,
            },
          },
        },
      },
      assets: true,
    },
  });

export const upsertLessonProgress = (
  enrollmentId: string,
  lessonId: string,
  completed: boolean,
) => {
  const timestamp = new Date();
  return prisma.lessonProgress.upsert({
    where: {
      lessonId_enrollmentId: {
        lessonId,
        enrollmentId,
      },
    },
    update: {
      percentage: completed ? 100 : 0,
      lastViewedAt: timestamp,
      completedAt: completed ? timestamp : null,
    },
    create: {
      enrollmentId,
      lessonId,
      percentage: completed ? 100 : 0,
      lastViewedAt: timestamp,
      completedAt: completed ? timestamp : null,
    },
  });
};

export const recalculateEnrollmentStatus = async (enrollmentId: string) => {
  const enrollment = await prisma.enrollment.findUnique({
    where: { id: enrollmentId },
    include: {
      course: {
        include: {
          modules: {
            include: {
              lessons: true,
            },
          },
        },
      },
      progress: true,
    },
  });

  if (!enrollment) {
    return null;
  }

  const totalLessons = enrollment.course.modules.reduce(
    (total, module) => total + module.lessons.length,
    0,
  );

  const completedLessons = enrollment.progress.filter(
    (item) => item.completedAt !== null,
  ).length;

  const percentage = totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100);

  const nextStatus =
    percentage === 100 ? EnrollmentStatus.COMPLETED : EnrollmentStatus.ACTIVE;

  await prisma.enrollment.update({
    where: { id: enrollmentId },
    data: {
      status: nextStatus,
      completedAt: percentage === 100 ? new Date() : null,
    },
  });

  return {
    percentage,
    status: nextStatus,
  };
};

export const recordOrderAndEnrollment = async (params: {
  userId: string;
  courseId: string;
  order: {
    stripePaymentIntentId?: string | null;
    stripeCustomerId?: string | null;
    totalAmount: number;
    currency: string;
  };
}) => {
  const { userId, courseId, order } = params;

  const coursePrice = await prisma.productPrice.findUnique({
    where: {
      courseId,
    },
  });

  const createdOrder = await prisma.order.upsert({
    where: {
      stripePaymentIntentId: order.stripePaymentIntentId ?? "not-set",
    },
    create: {
      userId,
      status: OrderStatus.PAID,
      totalAmount: order.totalAmount,
      currency: order.currency,
      stripePaymentIntentId: order.stripePaymentIntentId ?? undefined,
      stripeCustomerId: order.stripeCustomerId ?? undefined,
      items: {
        create: {
          courseId,
          priceId: coursePrice?.id,
          amount: order.totalAmount,
        },
      },
    },
    update: {
      status: OrderStatus.PAID,
      stripeCustomerId: order.stripeCustomerId ?? undefined,
    },
  });

  const enrollment = await prisma.enrollment.upsert({
    where: {
      userId_courseId: {
        userId,
        courseId,
      },
    },
    update: {
      status: EnrollmentStatus.ACTIVE,
      orderId: createdOrder.id,
    },
    create: {
      userId,
      courseId,
      orderId: createdOrder.id,
      status: EnrollmentStatus.ACTIVE,
    },
  });

  return enrollment;
};

export const formatCourseLevel = (level: CourseLevel) => {
  switch (level) {
    case CourseLevel.BEGINNER:
      return "Beginner";
    case CourseLevel.INTERMEDIATE:
      return "Intermediate";
    case CourseLevel.ADVANCED:
      return "Advanced";
    default:
      return "All Levels";
  }
};
