import React, { useState } from 'react';
import { Member } from '../types';

interface AvatarProps {
  member: Member;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'w-5 h-5 text-[10px]',
  sm: 'w-6 h-6 text-[10px]',
  md: 'w-9 h-9 text-xs',
  lg: 'w-16 h-16 text-lg',
};

export const Avatar: React.FC<AvatarProps> = ({ member, size = 'md', className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed || !member.avatarUrl) {
    return (
      <div
        role="img"
        aria-label={member.name}
        className={`${SIZE_CLASSES[size]} rounded-full bg-light-surface-variant dark:bg-dark-surface-variant text-light-on-surface-variant dark:text-dark-on-surface-variant font-headline font-semibold flex items-center justify-center shrink-0 select-none ${className}`}
      >
        {member.initials}
      </div>
    );
  }

  return (
    <img
      src={member.avatarUrl}
      alt={member.name}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className={`${SIZE_CLASSES[size]} rounded-full object-cover shrink-0 ${className}`}
    />
  );
};
