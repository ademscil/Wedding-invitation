'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import type { Invitation } from '@prisma/client';
import type { TemplateTheme } from '@/templates/types';
import type { GalleryImage } from '@/types';
import {
  parseSettings,
  isSectionVisible,
  parseGalleryImages,
} from '@/lib/invitation-data';
import { ModalDialog } from '@/components/ui/modal-dialog';
import { useReducedMotion, SectionHeading } from '../motion';
import { alpha } from './editorial-helpers';

interface GallerySectionProps {
  invitation: Invitation;
  theme: TemplateTheme;
}

export function GallerySection({ invitation, theme }: GallerySectionProps) {
  const visible = isSectionVisible(
    parseSettings(invitation.settings),
    'showGallery'
  );

  const images = parseGalleryImages(invitation.galleryImages);
  const [selectedImage, setSelectedImage] = useState<GalleryImage | null>(null);
  const reduced = useReducedMotion();

  if (!visible || images.length === 0) return null;

  return (
    <section
      className="px-6 py-20"
      style={{ backgroundColor: theme.colors.background }}
    >
      <div className="mx-auto max-w-xl">
        <SectionHeading
          title="Galeri Foto"
          subtitle="Momen-momen berharga kami"
          theme={theme}
        />

        <div
          className={
            images.length === 1
              ? 'mx-auto max-w-xs'
              : 'grid grid-cols-2 gap-3 sm:gap-3.5'
          }
        >
          {images.map((image, index) => (
            <motion.button
              key={image.id}
              type="button"
              aria-label={image.caption || `Lihat foto galeri ${index + 1}`}
              className="group relative aspect-[4/5] overflow-hidden rounded-2xl border shadow-sm"
              style={{ borderColor: alpha(theme.colors.secondary, '35') }}
              initial={reduced ? undefined : { opacity: 0, y: 20, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.55,
                delay: (index % 2) * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              onClick={() => setSelectedImage(image)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.url}
                width={400}
                height={500}
                alt={image.caption || `Foto galeri ${index + 1}`}
                className={
                  reduced
                    ? 'h-full w-full object-cover'
                    : 'wi-ken-burns h-full w-full object-cover transition-transform duration-500 group-hover:scale-105'
                }
                style={
                  reduced
                    ? undefined
                    : { animationDelay: `${(index % 4) * -3}s` }
                }
                loading="lazy"
              />
              {image.caption && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-3 text-left opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  <p className="text-xs text-white">{image.caption}</p>
                </div>
              )}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Standardized native <dialog> lightbox */}
      <ModalDialog
        open={Boolean(selectedImage)}
        onOpenChange={(open) => {
          if (!open) setSelectedImage(null);
        }}
        title={selectedImage?.caption || 'Foto galeri'}
        hideHeader
        tone="dark"
        maxWidthClass="max-w-3xl"
      >
        {selectedImage && (
          <figure className="flex flex-col items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selectedImage.url}
              alt={selectedImage.caption || 'Foto galeri'}
              className="max-h-[78svh] w-auto max-w-full rounded-xl object-contain"
            />
            {selectedImage.caption && (
              <figcaption className="text-center text-sm text-white/85">
                {selectedImage.caption}
              </figcaption>
            )}
          </figure>
        )}
      </ModalDialog>
    </section>
  );
}
