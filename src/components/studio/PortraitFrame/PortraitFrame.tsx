import classNames from 'classnames';
import Image from 'next/image';

import classes from './PortraitFrame.module.scss';

type PortraitFrameProps = {
  src: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
  priority?: boolean;
  fetchPriority?: 'high' | 'low' | 'auto';
  decoding?: 'async' | 'auto' | 'sync';
  className?: string;
};

const PortraitFrame = ({
  src,
  alt,
  caption,
  width = 708,
  height = 593,
  priority = false,
  fetchPriority,
  decoding,
  className,
}: PortraitFrameProps) => (
  <figure className={classNames(classes.frame, className)} data-portrait="home">
    <div className={classes.stage}>
      <div className={classes.plate} aria-hidden="true" />
      <div className={classes.orbit} aria-hidden="true" />
      <div className={classes.marks} aria-hidden="true">
        <span data-corner="tl" />
        <span data-corner="tr" />
        <span data-corner="bl" />
        <span data-corner="br" />
      </div>
      <div className={classes.clip}>
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          priority={priority}
          fetchPriority={fetchPriority}
          decoding={decoding}
          sizes="(max-width: 900px) 240px, 340px"
          className={classes.portrait}
        />
      </div>
    </div>
    {caption ? <figcaption className={classes.caption}>{caption}</figcaption> : null}
  </figure>
);

export default PortraitFrame;
