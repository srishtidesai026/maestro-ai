"use client";

import React from "react"
import { useUser, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { ChevronDown, FileText, GraduationCap, LayoutDashboard, PenBox, StarsIcon } from "lucide-react"

import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuGroup,
} from "@/components/ui/dropdown-menu"



const Header = () => {

    const { user, isLoaded } = useUser();
    const { isSignedIn } = useUser();

    return (
        <header className="fixed top-0 w-full border-b bg-background/80 backdrop-blur-md z-50 supports-[backdrop-filter]:bg-background/60">
            <nav className="w-full px-6 h-16 flex items-center justify-between">
                <Link href="/">
                    <Image src="/logo.png" alt="Maestro Logo" width={200} height={60}
                        className="h-12 py-1 w-auto object-contain" />
                </Link>

                <div className="flex items center space-x-2 md:space-x-4">

                    {/* BEFORE LOGIN */}
                    {!isSignedIn && (
                        <SignInButton>
                            <Button variant="outline">
                                Sign In
                            </Button>
                        </SignInButton>
                    )}

                    {isSignedIn && (
                        <>
                            <Link href="/dashboard">
                                <Button variant="outline">
                                    <LayoutDashboard className="h-4 w-4" />
                                    <span className="hidden md:block">Industry Insights</span>
                                </Button>
                            </Link>

                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button>
                                        <StarsIcon className="h-4 w-4" />
                                        <span className="hidden md:block">Growth Tools</span>
                                        <ChevronDown className="h-4 w-4" />
                                    </Button>
                                </DropdownMenuTrigger>

                                <DropdownMenuContent>
                                    <DropdownMenuGroup>
                                        {/* <DropdownMenuLabel>My Account</DropdownMenuLabel> */}
                                        <DropdownMenuItem>
                                            <Link href={'/resume'} className="flex items-center gap-2">
                                                <FileText className="h-4 w-4" />
                                                <span className="hidden md:block">Build Resume</span>
                                            </Link>
                                        </DropdownMenuItem>

                                        <DropdownMenuItem>
                                            <Link href={'/ai-cover-letter'} className="flex items-center gap-2">
                                                <PenBox className="h-4 w-4" />
                                                <span className="hidden md:block">Cover Letter</span>
                                            </Link>
                                        </DropdownMenuItem>

                                        <DropdownMenuItem>
                                            <Link href={'/interview'} className="flex items-center gap-2">
                                                <GraduationCap className="h-4 w-4" />
                                                <span className="hidden md:block">Interview Prep</span>
                                            </Link>
                                        </DropdownMenuItem>
                                    </DropdownMenuGroup>

                                    <DropdownMenuSeparator />

                                    <DropdownMenuGroup>
                                        <DropdownMenuItem>Team</DropdownMenuItem>
                                        <DropdownMenuItem>Subscription</DropdownMenuItem>
                                    </DropdownMenuGroup>

                                </DropdownMenuContent>

                            </DropdownMenu>


                            <UserButton
                                appearance={{
                                    elements: {
                                        avatarBox: "w-10 h-10",
                                        userButtonPopoverCard: "shadow-x1",
                                        userPreviewMainIdentifier: "font-semibold",
                                    },
                                }
                                }
                                afterSignOutUrl="/"
                            />
                        </>
                    )}
                </div>


                {/* {!isSignedIn ? (
                    <>
                        <SignInButton />

                        <SignUpButton>
                            <Button variant="outline">
                                Sign Up
                            </Button>
                        </SignUpButton>
                    </>
                ) : (
                    <UserButton />
                )} */}
            </nav>

        </header >
    )
}

export default Header;

