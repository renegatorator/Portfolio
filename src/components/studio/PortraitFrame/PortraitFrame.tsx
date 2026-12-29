import classNames from 'classnames';
import Image from 'next/image';
import { useRef } from 'react';

import { useViewportPose } from '@/utils/hooks/useViewportPose';

import Contour from './Contour';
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
}: PortraitFrameProps) => {
  const stage = useRef<HTMLDivElement>(null);
  useViewportPose(stage);
  return (
    <figure className={classNames(classes.frame, className)} data-portrait="home">
      <div ref={stage} className={classes.stage}>
        <div className={classes.glow} aria-hidden="true" />
        <Contour />
        <div className={classes.mount}>
          <div className={classes.rail} aria-hidden="true">
            <div className={classes.rim} />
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
              sizes="(max-width: 760px) 214px, (max-width: 1200px) 26vw, 320px"
              className={classes.portrait}
            />
          </div>
        </div>
      </div>
      {caption ? <figcaption className={classes.caption}>{caption}</figcaption> : null}
    </figure>
  );
};

export default PortraitFrame;
