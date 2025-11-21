import React from 'react';
import { cn } from '@/lib/utils';

interface UserRolePillProps {
  role: 'USER' | 'SUPERVISOR' | 'ADMIN' | null | undefined;
}

const UserRolePill: React.FC<UserRolePillProps> = ({ role }) => {
  if (!role) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.16em] text-gray-500">
        <i className="ri-user-3-line text-[10px] text-gray-400" />
        unknown
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.16em]',
        role === 'ADMIN' && 'border-purple-200 bg-purple-50 text-purple-600',
        role === 'SUPERVISOR' && 'border-red-200 bg-red-50 text-red-600',
        role === 'USER' && 'border-[#1d9bf0]/40 bg-[#e8f3ff] text-[#1d9bf0]'
      )}
    >
      <i
        className={cn(
          'text-[10px]',
          role === 'ADMIN' && 'ri-shield-line text-purple-500',
          role === 'SUPERVISOR' && 'ri-glasses-2-line text-red-500',
          role === 'USER' && 'ri-user-3-line text-blue-500'
        )}
      />
      {role.toLowerCase()}
    </span>
  );
};

export default UserRolePill;
