
"use client";

import Link from 'next/link';
import { Button } from "@/components/ui/button";
import React, { useEffect, useRef } from 'react'
import Image from 'next/image';

const HeroSection = () => {

    const imageRef = useRef(null);

    useEffect(() => {
        const imageElement = imageRef.current;

        const handleScroll = () => {

            const scrollPosition = window.scrollY;
            const scrollThreshold = 100;

            if (scrollPosition > scrollThreshold) {
                imageElement.classList.add("scrolled");
            }
            else {
                imageElement.classList.remove("scrolled");
            }

            console.log("scrolling", window.scrollY);
        };

        window.addEventListener("scroll", handleScroll);

        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <section className="w-full pt-36 md:pt-42 pb-28">
            <div className="max-w-4xl mx-auto text-center space-y-2 px-4">

                <div className="space-y-6">
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-[1.1] max-w-6xl mx-auto gradient-title">
                        Your Personalized Career Guidance for <br className="hidden md:block" />
                        Professional Success
                    </h1>

                    <p className="text-lg text-muted-foreground">
                        Advance your career with personalized guidance, interview prep,
                        and AI-powered tools for job success
                    </p>
                </div>

                <div className="flex justify-center mb-0">
                    <Link href="/dashboard">
                        <Button size="lg" className="px-8">
                            Get Started
                        </Button>
                    </Link>
                </div>

                <div className="hero-image-wrapper mt-0">
                    <div ref={imageRef} className="hero-image flex justify-center">
                        <Image
                            src="/banner.jpg"
                            ref={imageRef}
                            width={1280}
                            height={600}
                            quality={100}
                            alt="Banner Maestro"
                            className="rounded-lg shadow-2xl border"
                            priority
                        />
                    </div>
                </div>

            </div>
        </section>
    );
};

export default HeroSection;