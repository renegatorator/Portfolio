import { RefObject, useRef } from 'react';

import { useViewportPose } from '@/utils/hooks/useViewportPose';

import classes from './InterfaceAssembly.module.scss';

type InterfaceAssemblyProps = {
  pointerRoot: RefObject<HTMLElement | null>;
};

const InterfaceAssembly = ({ pointerRoot }: InterfaceAssemblyProps) => {
  const stageRef = useRef<HTMLDivElement>(null);
  useViewportPose(stageRef, { pointerRoot, range: 220 });

  return (
    <div className={classes.slot}>
      <div className={classes.stage} ref={stageRef} data-assembly="services">
        <div className={classes.scene}>
          <div className={`${classes.plane} ${classes.back}`}>
            <svg viewBox="0 0 320 200" className={classes.drawing} aria-hidden="true">
              <path
                d="M36 150 C78 150 84 112 124 108 S186 78 214 84 268 52 292 46"
                className={classes.route}
              />
              <circle cx="36" cy="150" r="4" className={classes.node} />
              <circle cx="124" cy="108" r="4" className={classes.node} />
              <circle cx="214" cy="84" r="4" className={classes.node} />
              <circle cx="292" cy="46" r="4" className={classes.node} />
            </svg>
          </div>
          <div className={`${classes.plane} ${classes.mid}`}>
            <svg viewBox="0 0 320 200" className={classes.drawing} aria-hidden="true">
              <rect x="22" y="128" width="72" height="40" rx="8" className={classes.module} />
              <rect x="96" y="86" width="78" height="44" rx="8" className={classes.module} />
              <rect x="184" y="62" width="70" height="40" rx="8" className={classes.moduleHot} />
              <rect x="258" y="24" width="46" height="36" rx="8" className={classes.module} />
              <path d="M94 148 H108 M174 108 H184 M254 82 H258" className={classes.link} />
            </svg>
          </div>
          <div className={`${classes.plane} ${classes.front}`}>
            <div className={classes.window}>
              <div className={classes.chrome} aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <div className={classes.windowBody}>
                <div className={classes.sidebar} aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <svg viewBox="0 0 180 110" className={classes.chart} aria-hidden="true">
                  <path
                    d="M8 86 C32 86 40 64 62 60 S104 40 124 44 158 22 172 18"
                    className={classes.chartLine}
                  />
                  <path
                    d="M8 86 C32 86 40 64 62 60 S104 40 124 44 158 22 172 18 V98 H8 Z"
                    className={classes.chartFill}
                  />
                </svg>
              </div>
            </div>
            <div className={classes.sheen} aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterfaceAssembly;
