import Image from 'next/image';
import type { CSSProperties } from 'react';
import type { Project } from '@/content/projects';

type ProjectVisualProps = {
  project: Project;
  sizes: string;
  /** Texto alternativo; padrão: o da capa. `''` = decorativo. */
  alt?: string;
  priority?: boolean;
  className?: string;
  style?: CSSProperties;
};

/** Capa do projeto preenchendo o pai (relative) — usada por capas, índice e navegação. */
export function ProjectVisual({
  project,
  sizes,
  alt,
  priority,
  className,
  style,
}: ProjectVisualProps) {
  return (
    <Image
      src={project.cover.src}
      alt={alt ?? project.cover.alt}
      fill
      sizes={sizes}
      priority={priority}
      style={style}
      className={className}
    />
  );
}
