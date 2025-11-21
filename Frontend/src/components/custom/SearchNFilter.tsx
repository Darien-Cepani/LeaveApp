import React from 'react';

interface SearchNFilterProps {
  search: string;
  onSearchChange: (value: string) => void;
  statusFilter: 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED';
  onStatusFilterChange: (value: 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED') => void;
  typeFilter: 'ALL' | 'VACATION' | 'COMPENSATION' | 'DAY_OFF';
  onTypeFilterChange: (value: 'ALL' | 'VACATION' | 'COMPENSATION' | 'DAY_OFF') => void;
  sortKey: string;
  onSortKeyChange: (value: string) => void;
  sortDir: 'asc' | 'desc';
  onSortDirChange: (value: 'asc' | 'desc') => void;
  searchPlaceholder?: string;
  showUserRoleFilter?: boolean;
  userRoleFilter?: 'ALL' | 'USER' | 'SUPERVISOR' | 'ADMIN';
  onUserRoleFilterChange?: (value: 'ALL' | 'USER' | 'SUPERVISOR' | 'ADMIN') => void;
}

const SearchNFilter: React.FC<SearchNFilterProps> = ({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  typeFilter,
  onTypeFilterChange,
  sortKey,
  onSortKeyChange,
  sortDir,
  onSortDirChange,
  searchPlaceholder,
  showUserRoleFilter,
  userRoleFilter,
  onUserRoleFilterChange,
}) => {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs mt-1 md:mt-0">
      <input
        type="text"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder={searchPlaceholder ?? 'Search by type, status or reason'}
        className="h-8 w-60 rounded-md border border-input bg-background px-2 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      />
      <select
        value={statusFilter}
        onChange={(e) =>
          onStatusFilterChange(
            e.target.value as 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'
          )
        }
        className="h-8 rounded-md border border-input bg-background px-2 text-xs shadow-sm"
      >
        <option value="ALL">All statuses</option>
        <option value="PENDING">Pending</option>
        <option value="APPROVED">Approved</option>
        <option value="REJECTED">Rejected</option>
      </select>
      <select
        value={typeFilter}
        onChange={(e) =>
          onTypeFilterChange(
            e.target.value as 'ALL' | 'VACATION' | 'COMPENSATION' | 'DAY_OFF'
          )
        }
        className="h-8 rounded-md border border-input bg-background px-2 text-xs shadow-sm"
      >
        <option value="ALL">All types</option>
        <option value="VACATION">Vacation</option>
        <option value="COMPENSATION">Compensation</option>
        <option value="DAY_OFF">Day off</option>
      </select>
      <select
        value={sortKey}
        onChange={(e) =>
          onSortKeyChange(
            e.target.value as 'applied' | 'start' | 'status' | 'type',
          )
        }
        className="h-8 rounded-md border border-input bg-background px-2 text-xs shadow-sm"
      >
        <option value="applied">Sort by date applied</option>
        <option value="start">Sort by start date</option>
        <option value="status">Sort by status</option>
        <option value="type">Sort by type</option>
      </select>
      <select
        value={sortDir}
        onChange={(e) => onSortDirChange(e.target.value as 'asc' | 'desc')}
        className="h-8 rounded-md border border-input bg-background px-2 text-xs shadow-sm"
      >
        <option value="asc">Ascending</option>
        <option value="desc">Descending</option>
      </select>
      {showUserRoleFilter && userRoleFilter && onUserRoleFilterChange && (
        <select
          value={userRoleFilter}
          onChange={(e) =>
            onUserRoleFilterChange(
              e.target.value as 'ALL' | 'USER' | 'SUPERVISOR' | 'ADMIN',
            )
          }
          className="h-8 rounded-md border border-input bg-background px-2 text-xs shadow-sm"
        >
          <option value="ALL">All roles</option>
          <option value="USER">User</option>
          <option value="SUPERVISOR">Supervisor</option>
          <option value="ADMIN">Admin</option>
        </select>
      )}
    </div>
  );
};

export default SearchNFilter;
