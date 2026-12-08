import { Link } from "react-router-dom";
import { ArrowRight, Star } from "lucide-react";
import { Card } from "./ui/card";
import { IPublicEducator } from "@/redux/features/teacher/publicTeacherApi";

export const getEducatorName = (name: IPublicEducator["name"]): string => {
  if (typeof name === "string") return name;
  return `${name?.firstName || ""} ${name?.lastName || ""}`.trim() || "Instructor";
};

export const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

const EducatorCard = ({ educator }: { educator: IPublicEducator }) => {
  const name = getEducatorName(educator.name);

  return (
    <Link
      to={`/educators/${educator._id}`}
      className="group block h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
    >
      <Card className="flex h-full flex-col overflow-hidden rounded-2xl border-gray-100 bg-white shadow-sm transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-xl">
        <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-gradient-to-br from-green-100 to-emerald-50">
          {educator.profileImg ? (
            <img
              src={educator.profileImg}
              alt={name}
              loading="lazy"
              className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <span className="text-5xl font-bold text-green-600">{getInitials(name)}</span>
          )}
          {educator.totalReviews > 0 && (
            <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-white/95 px-3 py-1 text-sm font-bold text-gray-900 shadow">
              <Star size={14} className="fill-amber-400 text-amber-400" />
              {educator.averageRating.toFixed(1)}
              <span className="font-normal text-gray-500">({educator.totalReviews.toLocaleString()})</span>
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-5 text-left">
          <h3 className="line-clamp-1 text-lg font-bold text-gray-900">{name}</h3>
          <p className="mt-1 line-clamp-2 text-sm font-medium text-green-700">
            {educator.specialization || "Sustainability Educator"}
          </p>
          {educator.bio && <p className="mt-2 line-clamp-2 text-sm text-gray-600">{educator.bio}</p>}

          <div className="mt-auto pt-4">
            <p className="border-t border-gray-100 pt-3 text-sm text-gray-500">
              {educator.totalCourses} {educator.totalCourses === 1 ? "course" : "courses"}
              {educator.totalStudents > 0 &&
                ` · ${educator.totalStudents.toLocaleString()} ${educator.totalStudents === 1 ? "student" : "students"}`}
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-green-600">
              View profile
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
            </span>
          </div>
        </div>
      </Card>
    </Link>
  );
};

export default EducatorCard;
