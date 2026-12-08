import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  Globe,
  GraduationCap,
  Linkedin,
  LucideIcon,
  MessageSquare,
  Share2,
  Star,
  Users,
  Youtube,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getEducatorName, getInitials } from "@/components/EducatorCard";
import {
  IPublicEducatorCourse,
  useGetPublicEducatorQuery,
} from "@/redux/features/teacher/publicTeacherApi";
import { toast } from "@/utils/toast";

const BIO_PREVIEW_LENGTH = 420;

const CourseTile = ({ course }: { course: IPublicEducatorCourse }) => (
  <Link
    to={`/courses/${course._id}`}
    className="group rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
  >
    <Card className="h-full flex flex-col overflow-hidden rounded-2xl border-gray-100 shadow-sm transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-xl">
      <div className="aspect-video overflow-hidden bg-green-50">
        <img
          src={course.courseThumbnail || "/images/default-course.svg"}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        {course.courseLevel && (
          <span className="mb-2 w-fit rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
            {course.courseLevel}
          </span>
        )}
        <h3 className="line-clamp-2 text-lg font-bold text-gray-900">{course.title}</h3>
        {course.subtitle && (
          <p className="mt-1 line-clamp-2 text-sm text-gray-600">{course.subtitle}</p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500">
          {!!course.totalReviews && (
            <span className="flex items-center gap-1">
              <Star size={14} className="fill-amber-400 text-amber-400" />
              <span className="font-semibold text-gray-900">{course.averageRating?.toFixed(1)}</span>
              ({course.totalReviews.toLocaleString()})
            </span>
          )}
          {course.studentCount > 0 && (
            <span className="flex items-center gap-1">
              <Users size={14} />
              {course.studentCount.toLocaleString()} enrolled
            </span>
          )}
        </div>
        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-xl font-bold text-gray-900">
            {course.coursePrice ? `$${course.coursePrice}` : "Free"}
          </span>
          <span className="text-sm font-semibold text-green-600 group-hover:underline">View course</span>
        </div>
      </div>
    </Card>
  </Link>
);

const EducatorProfile = () => {
  const { teacherId = "" } = useParams();
  const { data, isLoading, isError } = useGetPublicEducatorQuery(teacherId, { skip: !teacherId });
  const [isBioOpen, setIsBioOpen] = useState(false);
  const educator = data?.data;

  if (isLoading) {
    return (
      <div className="container mx-auto mt-20 max-w-6xl space-y-6 px-4 py-10">
        <Skeleton className="h-64 rounded-3xl" />
        <Skeleton className="h-40 rounded-2xl" />
      </div>
    );
  }

  if (isError || !educator) {
    return (
      <div className="container mx-auto mt-20 px-4 py-24 text-center">
        <GraduationCap className="mx-auto mb-4 text-green-500" size={40} />
        <h1 className="mb-2 text-2xl font-bold text-gray-900">Instructor not found</h1>
        <p className="mb-6 text-gray-600">This profile isn't available right now.</p>
        <Button asChild>
          <Link to="/educators">Browse all educators</Link>
        </Button>
      </div>
    );
  }

  const name = getEducatorName(educator.name);
  const headline = educator.specialization || "Sustainability Educator";
  const isLongBio = (educator.bio?.length ?? 0) > BIO_PREVIEW_LENGTH;

  // Only show numbers that help a visitor decide; a row of zeros doesn't.
  const stats = [
    educator.totalReviews > 0 && {
      icon: Star,
      value: educator.averageRating.toFixed(1),
      label: "Instructor rating",
    },
    educator.totalReviews > 0 && {
      icon: MessageSquare,
      value: educator.totalReviews.toLocaleString(),
      label: "Reviews",
    },
    educator.totalStudents > 0 && {
      icon: Users,
      value: educator.totalStudents.toLocaleString(),
      label: "Students",
    },
    { icon: BookOpen, value: educator.totalCourses, label: "Courses" },
  ].filter(Boolean) as { icon: LucideIcon; value: string | number; label: string }[];

  const links = [
    { href: educator.socialLinks?.website, label: "Website", icon: Globe },
    { href: educator.socialLinks?.linkedin, label: "LinkedIn", icon: Linkedin },
    { href: educator.socialLinks?.youtube, label: "YouTube", icon: Youtube },
  ].filter((link) => link.href && /^https?:\/\//i.test(link.href));

  const shareProfile = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Profile link copied");
    } catch {
      toast.error("Couldn't copy the link");
    }
  };

  return (
    <div className="mt-20 bg-gradient-to-b from-green-50/60 to-white pb-20">
      <section className="bg-gradient-to-br from-emerald-900 via-green-800 to-green-600 pb-24 pt-10 text-white">
        <div className="container mx-auto max-w-6xl px-4">
          <Link to="/educators" className="mb-8 inline-flex items-center gap-2 text-sm text-green-100 hover:text-white">
            <ArrowLeft size={16} /> All educators
          </Link>
          <div className="flex flex-col items-center gap-8 text-center md:flex-row md:text-left">
            <Avatar className="h-40 w-40 border-4 border-white/80 shadow-2xl md:h-48 md:w-48">
              <AvatarImage src={educator.profileImg || undefined} alt={name} className="object-cover" />
              <AvatarFallback className="bg-green-100 text-5xl font-bold text-green-700">
                {getInitials(name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-green-200">Instructor</p>
              <h1 className="font-display text-3xl font-bold sm:text-5xl">{name}</h1>
              <p className="mt-3 text-lg text-green-50">{headline}</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
                <Button asChild className="bg-white text-green-800 hover:bg-green-50">
                  <a href="#courses">Explore courses</a>
                </Button>
                <Button
                  variant="outline"
                  onClick={shareProfile}
                  className="border-white/60 bg-transparent text-white hover:bg-white/10 hover:text-white"
                >
                  <Share2 size={16} className="mr-2" /> Share
                </Button>
                {links.map(({ href, label, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 hover:bg-white/25"
                  >
                    <Icon size={18} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto max-w-6xl px-4">
        <Card className="-mt-12 flex flex-wrap justify-center divide-gray-100 rounded-2xl border-0 p-2 shadow-xl sm:divide-x">
          {stats.map(({ icon: Icon, value, label }) => (
            <div key={label} className="min-w-[9rem] flex-1 px-4 py-5 text-center">
              <div className="flex items-center justify-center gap-2 text-2xl font-bold text-gray-900">
                <Icon size={20} className="text-green-600" />
                {value}
              </div>
              <div className="mt-1 text-sm text-gray-500">{label}</div>
            </div>
          ))}
        </Card>

        {educator.bio && (
          <section className="mt-14 max-w-3xl">
            <h2 className="mb-4 text-2xl font-bold text-gray-900">About {name}</h2>
            <p className="whitespace-pre-line leading-relaxed text-gray-700">
              {isLongBio && !isBioOpen ? `${educator.bio.slice(0, BIO_PREVIEW_LENGTH).trimEnd()}…` : educator.bio}
            </p>
            {isLongBio && (
              <button
                type="button"
                onClick={() => setIsBioOpen((open) => !open)}
                aria-expanded={isBioOpen}
                className="mt-2 text-sm font-semibold text-green-600 hover:underline"
              >
                {isBioOpen ? "Show less" : "Read more"}
              </button>
            )}
          </section>
        )}

        <section id="courses" className="mt-14 scroll-mt-24">
          <h2 className="mb-6 text-2xl font-bold text-gray-900">
            Courses by {name} ({educator.totalCourses})
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {educator.courses.map((course) => (
              <CourseTile key={course._id} course={course} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default EducatorProfile;
