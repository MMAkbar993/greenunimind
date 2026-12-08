import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useGetMeQuery, useUpdateUserProfileMutation } from "@/redux/features/auth/authApi";
import { toast } from "@/utils/toast";

const BIO_LIMIT = 2000;
const HEADLINE_LIMIT = 120;

const emptyForm = {
  firstName: "",
  lastName: "",
  specialization: "",
  bio: "",
  website: "",
  linkedin: "",
  youtube: "",
};

const LINK_FIELDS = [
  { id: "website", label: "Website", placeholder: "https://your-site.com" },
  { id: "linkedin", label: "LinkedIn", placeholder: "https://www.linkedin.com/in/you" },
  { id: "youtube", label: "YouTube", placeholder: "https://www.youtube.com/@you" },
] as const;

const PublicProfileForm = () => {
  const { data, isLoading } = useGetMeQuery(undefined);
  const [updateProfile, { isLoading: isSaving }] = useUpdateUserProfileMutation();
  const [form, setForm] = useState(emptyForm);
  const user = data?.data;

  useEffect(() => {
    if (!user) return;
    setForm({
      firstName: user.name?.firstName || "",
      lastName: user.name?.lastName || "",
      specialization: user.specialization || "",
      bio: user.bio || "",
      website: user.socialLinks?.website || "",
      linkedin: user.socialLinks?.linkedin || "",
      youtube: user.socialLinks?.youtube || "",
    });
  }, [user]);

  const setField = (field: keyof typeof emptyForm) => (event: { target: { value: string } }) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!user?._id) return;
    try {
      await updateProfile({
        id: user._id,
        data: {
          name: { ...user.name, firstName: form.firstName, lastName: form.lastName },
          specialization: form.specialization,
          bio: form.bio,
          socialLinks: {
            website: form.website.trim(),
            linkedin: form.linkedin.trim(),
            youtube: form.youtube.trim(),
          },
        },
      }).unwrap();
      toast.success("Profile saved");
    } catch (error) {
      const message = (error as { data?: { message?: string } })?.data?.message;
      toast.error("Couldn't save your profile", { description: message });
    }
  };

  return (
    <Card>
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <CardTitle>Public instructor profile</CardTitle>
          <CardDescription>
            Students see this before they buy. A clear headline and a real story help them trust you.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="firstName">First name</Label>
              <Input id="firstName" required value={form.firstName} onChange={setField("firstName")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last name</Label>
              <Input id="lastName" required value={form.lastName} onChange={setField("lastName")} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="specialization">Headline</Label>
            <Input
              id="specialization"
              maxLength={HEADLINE_LIMIT}
              placeholder="e.g. Climate policy researcher and renewable energy trainer"
              value={form.specialization}
              onChange={setField("specialization")}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="bio">About you</Label>
            <Textarea
              id="bio"
              rows={7}
              maxLength={BIO_LIMIT}
              placeholder="Your experience, what you teach, and what students will be able to do afterwards."
              value={form.bio}
              onChange={setField("bio")}
            />
            <p className="text-right text-xs text-muted-foreground">
              {form.bio.length}/{BIO_LIMIT}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {LINK_FIELDS.map(({ id, label, placeholder }) => (
              <div key={id} className="space-y-2">
                <Label htmlFor={id}>{label}</Label>
                <Input id={id} type="url" placeholder={placeholder} value={form[id]} onChange={setField(id)} />
              </div>
            ))}
          </div>

          <p className="text-sm text-muted-foreground">Account email: {user?.email}</p>
        </CardContent>
        <CardFooter className="flex flex-wrap justify-between gap-3">
          {user?._id ? (
            <Link
              to={`/educators/${user._id}`}
              className="inline-flex items-center gap-1 text-sm font-medium text-green-600 hover:underline"
            >
              View public profile <ExternalLink size={14} />
            </Link>
          ) : (
            <span />
          )}
          <Button type="submit" disabled={isSaving || isLoading || !user}>
            {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save changes
          </Button>
        </CardFooter>
        <p className="px-6 pb-4 text-xs text-muted-foreground">
          Your public page appears once you have at least one published course.
        </p>
      </form>
    </Card>
  );
};

export default PublicProfileForm;
