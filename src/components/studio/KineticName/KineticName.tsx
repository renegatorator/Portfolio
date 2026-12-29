import StudioTitle from '@/components/studio/StudioTitle/StudioTitle';

import classes from './KineticName.module.scss';

type KineticNameProps = {
  givenName: string;
  familyName: string;
  className?: string;
};

const KineticName = ({ givenName, familyName, className }: KineticNameProps) => (
  <StudioTitle variant="name" className={className}>
    {givenName}{' '}
    {familyName === 'Krajnc' ? (
      <span className={classes.signature}>
        {familyName}
        <svg viewBox="0 0 310 96" fill="currentColor" aria-hidden="true" focusable="false">
          {/* A cut diagonal on the K and squared bowls echo the RK monogram. */}
          <path d="M1 0h12v72H1zM15 35 46 0h16L30 35l33 37H46L15 37Z" />
          <path d="M68 72V35l12-12h29v11H85l-5 5v33Z" />
          <path
            fillRule="evenodd"
            d="M116 23h39l11 11v38h-44l-9-9V51l9-9h32v-4l-5-5h-33Zm12 29-3 3v4l3 3h26V52Z"
          />
          <path d="M178 0h12v12h-12Zm0 23h12v61l-11 11h-19V84h14l4-4Z" />
          <path d="M202 72V23h41l11 11v38h-12V39l-5-5h-23v38Z" />
          <path d="M309 23v11h-29l-5 5v17l5 5h29v11h-35l-11-11V34l11-11Z" />
        </svg>
      </span>
    ) : (
      familyName
    )}
  </StudioTitle>
);

export default KineticName;
