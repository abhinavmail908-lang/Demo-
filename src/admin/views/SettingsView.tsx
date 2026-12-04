import { useState, type FormEvent } from 'react';
import {
  Database,
  KeyRound,
  Loader2,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import type { User } from '@supabase/supabase-js';
import type {
  AdminProfileDoc,
  ProfileRole,
  RestaurantDoc,
} from '../../types/database';
import {
  BOOTSTRAPPED_OWNER_EMAIL,
  supabaseConfigMeta,
} from '../../lib/supabase';
import {
  updateProfileRole,
  upsertAuthorizedProfile,
} from '../../services/restaurantService';
import type { NotifyFn } from '../types';

interface SettingsViewProps {
  user: User;
  ownerRole: ProfileRole | null;
  restaurant: RestaurantDoc;
  authorizedAdmins: AdminProfileDoc[];
  onSendPasswordReset: (email: string) => Promise<void>;
  onRefresh: () => Promise<void>;
  notify: NotifyFn;
}

export function SettingsView({
  user,
  ownerRole,
  restaurant,
  authorizedAdmins,
  onSendPasswordReset,
  onRefresh,
  notify,
}: SettingsViewProps) {
  const isOwner =
    ownerRole === 'owner' ||
    user.email?.toLowerCase() === BOOTSTRAPPED_OWNER_EMAIL.toLowerCase();

  const [sendingReset, setSendingReset] = useState(false);
  const [newUserId, setNewUserId] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<'manager' | 'admin' | 'owner'>('manager');
  const [addingAdmin, setAddingAdmin] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleResetPassword = async () => {
    if (!user.email) return;
    setSendingReset(true);
    try {
      await onSendPasswordReset(user.email);
      notify(
        'Password reset email sent',
        'success',
        `Check ${user.email} for your Supabase password recovery link.`
      );
    } catch {
      notify('Could not send password reset email', 'error');
    } finally {
      setSendingReset(false);
    }
  };

  const handleAddAdmin = async (e: FormEvent) => {
    e.preventDefault();
    if (!newUserId.trim() || !newEmail.trim()) {
      notify('Both Supabase Auth User UUID and email are required.', 'error');
      return;
    }
    setAddingAdmin(true);
    try {
      await upsertAuthorizedProfile({
        userId: newUserId.trim(),
        email: newEmail.trim(),
        role: newRole,
        restaurantId: restaurant.id,
      });
      setNewUserId('');
      setNewEmail('');
      await onRefresh();
      notify('Authorized team member saved', 'success');
    } catch (err) {
      notify(
        'Could not authorize account',
        'error',
        err instanceof Error ? err.message : undefined
      );
    } finally {
      setAddingAdmin(false);
    }
  };

  const handleRoleChange = async (
    profile: AdminProfileDoc,
    nextRole: ProfileRole,
    nextActive: boolean
  ) => {
    setUpdatingId(profile.id);
    try {
      await updateProfileRole({
        profileId: profile.id,
        role: nextRole,
        isActive: nextActive,
      });
      await onRefresh();
      notify(
        'Account permissions updated',
        'success',
        `${profile.email} is now "${nextRole}" (${nextActive ? 'active' : 'suspended'}).`
      );
    } catch (err) {
      notify(
        'Could not update role',
        'error',
        err instanceof Error ? err.message : undefined
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
          Settings & Security
        </h2>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-0.5">
          Manage owner authentication, Supabase backend diagnostics, and Row Level Security team roles
        </p>
      </div>

      {/* Owner Account & Password */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="liquid-glass rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#1B4332] dark:text-[#74C69D]" />
            <h3 className="text-base font-bold text-neutral-900 dark:text-white">
              Authenticated Session
            </h3>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-2 border-b border-neutral-200/70 dark:border-white/10">
              <span className="text-neutral-500">Signed-in Email</span>
              <span className="font-semibold text-neutral-900 dark:text-white">
                {user.email}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-neutral-200/70 dark:border-white/10">
              <span className="text-neutral-500">Assigned Role</span>
              <span className="font-semibold capitalize text-emerald-700 dark:text-emerald-400">
                {ownerRole || 'owner'}
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-neutral-500">Supabase User UUID</span>
              <span className="font-mono text-[11px] text-neutral-600 dark:text-neutral-300 truncate max-w-[220px]">
                {user.id}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetPassword}
            disabled={sendingReset}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 text-xs font-semibold text-neutral-800 dark:text-white cursor-pointer"
          >
            {sendingReset ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <KeyRound className="w-3.5 h-3.5" />
            )}
            Send Password Reset Email
          </button>
        </div>

        {/* Supabase Workspace Info */}
        <div className="liquid-glass rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-[#1B4332] dark:text-[#74C69D]" />
            <h3 className="text-base font-bold text-neutral-900 dark:text-white">
              Supabase Backend Connection
            </h3>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-2 border-b border-neutral-200/70 dark:border-white/10">
              <span className="text-neutral-500">Project URL</span>
              <span className="font-mono text-[11px] font-medium text-neutral-800 dark:text-neutral-200 truncate max-w-[220px]">
                {supabaseConfigMeta.projectUrl}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-neutral-200/70 dark:border-white/10">
              <span className="text-neutral-500">Project Reference</span>
              <span className="font-mono text-[11px] text-neutral-700 dark:text-neutral-300">
                {supabaseConfigMeta.projectRef}
              </span>
            </div>
            <div className="flex justify-between py-2 border-b border-neutral-200/70 dark:border-white/10">
              <span className="text-neutral-500">Storage Bucket</span>
              <span className="font-mono text-[11px] text-neutral-700 dark:text-neutral-300">
                {supabaseConfigMeta.storageBucket}
              </span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-neutral-500">Restaurant Row ID</span>
              <span className="font-mono text-[11px] text-neutral-700 dark:text-neutral-300">
                restaurants/{restaurant.id}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Authorized Admin Accounts (Enforced by PostgreSQL RLS: Owners Only) */}
      <div className="liquid-glass rounded-3xl p-6 space-y-5">
        <div>
          <h3 className="text-base font-bold text-neutral-900 dark:text-white">
            Team Profiles & Role Access
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Public registration is disabled. Create users inside Supabase Dashboard → Authentication → Users, then assign an owner, admin, or manager role below (enforced by PostgreSQL RLS).
          </p>
        </div>

        {isOwner && (
          <form
            onSubmit={handleAddAdmin}
            className="grid grid-cols-1 md:grid-cols-4 gap-3"
          >
            <input
              type="text"
              required
              placeholder="Supabase User UUID"
              value={newUserId}
              onChange={(e) => setNewUserId(e.target.value)}
              className="px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10"
            />
            <input
              type="email"
              required
              placeholder="manager@demoresto.example"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-white/5 border border-neutral-200 dark:border-white/10"
            />
            <select
              value={newRole}
              onChange={(e) =>
                setNewRole(e.target.value as 'manager' | 'admin' | 'owner')
              }
              className="px-3.5 py-2 rounded-xl text-sm bg-white/80 dark:bg-[#18221D] border border-neutral-200 dark:border-white/10"
            >
              <option value="manager">Manager</option>
              <option value="admin">Admin</option>
              <option value="owner">Co-Owner</option>
            </select>
            <button
              type="submit"
              disabled={addingAdmin}
              className="px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
            >
              {addingAdmin ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <UserPlus className="w-4 h-4" />
              )}
              Authorize User
            </button>
          </form>
        )}

        <div className="divide-y divide-neutral-200/70 dark:divide-white/10">
          {authorizedAdmins.length === 0 ? (
            <div className="py-4 text-xs text-neutral-500">
              Primary owner: <span className="font-semibold">{BOOTSTRAPPED_OWNER_EMAIL}</span>
            </div>
          ) : (
            authorizedAdmins.map((profile) => {
              const isSelf = profile.id === user.id;
              const isUpdating = updatingId === profile.id;
              return (
                <div
                  key={profile.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-neutral-900 dark:text-white truncate">
                        {profile.email}
                      </p>
                      {isSelf && (
                        <span className="px-1.5 py-0.5 rounded-md bg-[#1B4332]/10 dark:bg-[#74C69D]/15 text-[#1B4332] dark:text-[#95D5B2] text-[10px] font-semibold">
                          You
                        </span>
                      )}
                      {!profile.isActive && (
                        <span className="px-1.5 py-0.5 rounded-md bg-red-500/10 text-red-600 dark:text-red-400 text-[10px] font-semibold">
                          Suspended
                        </span>
                      )}
                    </div>
                    <p className="text-neutral-400 font-mono text-[11px] truncate">
                      UUID: {profile.id}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {isOwner && !isSelf ? (
                      <>
                        <select
                          disabled={isUpdating}
                          value={profile.role}
                          onChange={(e) =>
                            void handleRoleChange(
                              profile,
                              e.target.value as ProfileRole,
                              profile.isActive
                            )
                          }
                          className="px-2.5 py-1.5 rounded-lg text-xs bg-white/80 dark:bg-[#18221D] border border-neutral-200 dark:border-white/10"
                        >
                          <option value="viewer">Viewer (No Admin)</option>
                          <option value="manager">Manager</option>
                          <option value="admin">Admin</option>
                          <option value="owner">Owner</option>
                        </select>
                        <button
                          type="button"
                          disabled={isUpdating}
                          onClick={() =>
                            void handleRoleChange(
                              profile,
                              profile.role,
                              !profile.isActive
                            )
                          }
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                            profile.isActive
                              ? 'text-red-600 dark:text-red-400 hover:bg-red-500/10'
                              : 'text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10'
                          }`}
                        >
                          {profile.isActive ? 'Suspend' : 'Activate'}
                        </button>
                      </>
                    ) : (
                      <span className="px-2.5 py-1 rounded-lg bg-[#1B4332]/10 dark:bg-[#74C69D]/15 text-[#1B4332] dark:text-[#95D5B2] font-semibold capitalize">
                        {profile.role}
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
