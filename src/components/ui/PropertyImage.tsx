"use client";

import React, { useState } from "react";
import clsx from "clsx";

export interface PropertyImageProps {
  src: string;
  alt: string;
  focalPoint?: string;
  aspectClass?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
}

export function PropertyImage({
  src,
  alt,
  focalPoint = "50% 50%",
  aspectClass = "aspect-[4/3]",
  priority = false,
  className,
  imgClassName,
}: PropertyImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={clsx(
        "group relative overflow-hidden bg-sandstone/60 ring-1 ring-inset ring-[#1A1917]/10 shadow-[0_18px_45px_-18px_rgba(26,25,23,0.22)]",
        aspectClass,
        className
      )}
    >
      {failed ? (
        <div className="flex h-full w-full items-center justify-center bg-linen px-6 text-center">
          <p className="font-sans text-xs uppercase tracking-widest text-taupe">
            Sagasraa Property Photograph
          </p>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding={priority ? "sync" : "async"}
          onError={() => setFailed(true)}
          style={{ objectPosition: focalPoint }}
          className={clsx(
            "h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]",
            imgClassName
          )}
        />
      )}
    </div>
  );
}
