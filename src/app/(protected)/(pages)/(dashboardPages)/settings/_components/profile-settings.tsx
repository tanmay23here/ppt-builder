"use client";

import React, { useState } from "react";
import { useUser } from "@clerk/nextjs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Camera, Loader2, Save, User } from "lucide-react";
import { toast } from "sonner";

const ProfileSettings = () => {
  const { user, isLoaded } = useUser();
  const [displayName, setDisplayName] = useState(
    user?.fullName || user?.firstName || ""
  );
  const [saving, setSaving] = useState(false);

  if (!isLoaded) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-10">
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  const initials = (user?.fullName || user?.firstName || "U")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleSave = async () => {
    if (!displayName.trim()) {
      toast.error("Name cannot be empty");
      return;
    }
    setSaving(true);
    try {
      // Update via Clerk user.update (available client-side)
      await user?.update({ firstName: displayName.trim() });
      toast.success("Profile updated successfully");
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to update profile", {
        description: err?.message || "Please try again",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="w-4 h-4" />
          Profile
        </CardTitle>
        <CardDescription>
          Manage your personal information and public profile
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Avatar Section */}
        <div className="flex items-center gap-5">
          <div className="relative group">
            <Avatar className="w-20 h-20">
              <AvatarImage src={user?.imageUrl} alt={user?.fullName ?? "Avatar"} />
              <AvatarFallback className="text-xl">{initials}</AvatarFallback>
            </Avatar>
            <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
              <Camera className="w-5 h-5 text-white" />
            </div>
          </div>
          <div>
            <p className="font-semibold text-sm">{user?.fullName || user?.firstName}</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              JPG, GIF or PNG. 1MB max.
            </p>
            <p className="text-xs text-muted-foreground">
              Profile photo is managed by your account provider
            </p>
          </div>
        </div>

        <Separator />

        {/* Name field */}
        <div className="grid gap-1.5">
          <Label htmlFor="displayName">Display Name</Label>
          <Input
            id="displayName"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Your name"
            onKeyDown={(e) => e.key === "Enter" && handleSave()}
          />
        </div>

        {/* Email field (read-only) */}
        <div className="grid gap-1.5">
          <Label htmlFor="email">Email Address</Label>
          <Input
            id="email"
            value={user?.primaryEmailAddress?.emailAddress || ""}
            readOnly
            disabled
            className="opacity-60"
          />
          <p className="text-xs text-muted-foreground">
            Your email is managed by your account provider
          </p>
        </div>

        {/* Clerk ID (read-only, for reference) */}
        <div className="grid gap-1.5">
          <Label htmlFor="userId">User ID</Label>
          <Input
            id="userId"
            value={user?.id || ""}
            readOnly
            disabled
            className="font-mono text-xs opacity-50"
          />
        </div>

        <div className="flex justify-end pt-2">
          <Button onClick={handleSave} disabled={saving} className="gap-2">
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ProfileSettings;
