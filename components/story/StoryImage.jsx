import Image from 'next/image';
import s from './story.module.css';

/**
 * A photo inside a clipping frame. The timelines animate the frame
 * (clip-path, position) and the inner [data-zoom] layer (scale), so the
 * image can be masked, revealed and zoomed independently.
 *
 * All story images load eagerly: they sit in the pinned stage from the
 * start, and must be ready before their scene arrives.
 */
export default function StoryImage({ image, sizes = '100vw', preload = false, quality = 85, className = '', ...rest }) {
  return (
    <div className={`${s.frame} ${className}`} {...rest}>
      <div className={s.zoom} data-zoom>
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes={sizes}
          quality={quality}
          preload={preload}
          loading={preload ? undefined : 'eager'}
          className={s.img}
        />
      </div>
    </div>
  );
}
