"use client";
import React from "react";
import { useForm } from "react-hook-form";
import { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { onboardingSchema } from "@/app/lib/schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import useFetch from "@/hooks/use-fetch";
import { updateUser } from "@/actions/user";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

const OnboardingForm = ({ industries }) => {

    const router = useRouter();
    const [selectedIndustry, setSelectedIndustry] = useState(null);

    const {
        loading: updateLoading,
        fn: updateUserFn,
        data: updateResult,
    } = useFetch(updateUser);

    const onSubmit = async (values) => {
        try {
            const formattedIndustry = `${values.industry}-${values.subIndustry
                .toLowerCase()
                .replace(/ /g, "-")}`;

            await updateUserFn({
                ...values,
                industry: formattedIndustry,
            });
        } catch (error) {
            console.error("Onboarding error:", error);
        }
    };

    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        watch,
    } = useForm({
        resolver: zodResolver(onboardingSchema),
    });

    useEffect(() => {
        if (updateResult?.success && !updateLoading) {
            toast.success("Profile completed successfully!");
            router.push("/dashboard");
            router.refresh();
        }
    }, [updateResult, updateLoading]);

    const watchIndustry = watch("industry");

    return (
        <div className="flex items-center justify-center bg-background">
            <Card className="w-full max-w-lg mt-10 mx-2">
                <CardHeader>
                    <CardTitle className="gradient-title text-4xl">
                        Complete Your Profile
                    </CardTitle>
                    <CardDescription>
                        Select your industry to get personalized career insights and
                        recommendations.
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        <div className="w-full max-w-md space-y-4">
                            {/* LEFT aligned label */}
                            <Label htmlFor="industry" className="block text-left">
                                Industry
                            </Label>

                            <Select
                                onValueChange={(value) => {
                                    setValue("industry", value);
                                    setSelectedIndustry(
                                        industries.find((ind) => ind.id === value)
                                    );
                                    setValue("subIndustry", "");
                                }}>
                                <SelectTrigger id="industry" className="w-full">
                                    <SelectValue placeholder="Select an Industry" />
                                </SelectTrigger>

                                <SelectContent>
                                    <SelectGroup>
                                        <SelectLabel>Industries</SelectLabel>
                                        {industries.map((ind) => (
                                            <SelectItem key={ind.id} value={ind.id}>
                                                {ind.name}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                            {errors.industry && (
                                <p className="text-sm text-red-500">
                                    {errors.industry.message}
                                </p>
                            )}


                            {watchIndustry && (
                                <div className="w-full max-w-md space-y-2">

                                    {/* Left-aligned label */}
                                    <Label htmlFor="subIndustry" className="block text-left">
                                        Specialization
                                    </Label>

                                    <Select
                                        onValueChange={(value) => setValue("subIndustry", value)}
                                    >
                                        {/* Full width trigger */}
                                        <SelectTrigger id="subIndustry" className="w-full">
                                            <SelectValue placeholder="Select your specialization" />
                                        </SelectTrigger>

                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectLabel>Specializations</SelectLabel>
                                                {selectedIndustry?.subIndustries.map((sub) => (
                                                    <SelectItem key={sub} value={sub}>
                                                        {sub}
                                                    </SelectItem>
                                                ))}
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>

                                    {errors.subIndustry && (
                                        <p className="text-sm text-red-500">
                                            {errors.subIndustry.message}
                                        </p>
                                    )}
                                </div>
                            )}


                            <div className="space-y-2">
                                <Label htmlFor="experience">Years of Experience</Label>
                                <Input
                                    id="experience"
                                    type="number"
                                    min="0"
                                    max="50"
                                    placeholder="Enter years of experience"
                                    {...register("experience")}
                                />
                                {errors.experience && (
                                    <p className="text-sm text-red-500">
                                        {errors.experience.message}
                                    </p>
                                )}
                            </div>


                            <div className="space-y-2">
                                <Label htmlFor="skills">Skills</Label>
                                <Input
                                    id="skills"
                                    placeholder="e.g., Python, JavaScript, Project Management"
                                    {...register("skills")}
                                />
                                <p className="text-sm text-muted-foreground">
                                    Separate multiple skills with commas
                                </p>
                                {errors.skills && (
                                    <p className="text-sm text-red-500">{errors.skills.message}</p>
                                )}
                            </div>


                            <div className="space-y-2">
                                <Label htmlFor="bio">Professional Bio</Label>
                                <Textarea
                                    id="bio"
                                    placeholder="Tell us about your professional background..."
                                    className="h-32"
                                    {...register("bio")}
                                />
                                {errors.bio && (
                                    <p className="text-sm text-red-500">{errors.bio.message}</p>
                                )}
                            </div>

                            <Button type="submit" className="w-full" disabled={updateLoading}>
                                {updateLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    "Complete Profile"
                                )}
                            </Button>

                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
};

export default OnboardingForm;