"use client";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createUserBySuperAdmin, updateUserRole, toggleUserStatus } from "@/actions";
import { UserPlus, Shield, CheckCircle, XCircle, Edit2, AlertCircle } from "lucide-react";
import type { Role } from "@/generated/prisma";
import { PaginationBar } from "@/components/admin/PaginationBar";

export interface UserRow {
  id: string;
  username: string;
  email: string;
  name: string;
  role: Role;
  isActive: boolean;
  createdAt: Date;
}

const ALL_ROLES: { value: Role; label: string }[] = [
  { value: "SUPER_ADMIN", label: "Super Admin" },
  { value: "ADMIN", label: "Admin" },
  { value: "CONTENT_ADMIN", label: "Content Admin" },
  { value: "CORE_TEAM", label: "Core Team" },
  { value: "ORGANIZER", label: "Organizer Lead" },
  { value: "MEMBER", label: "Member" },
];

export function UserManagementTable({ initialUsers, currentUserId }: { initialUsers: UserRow[]; currentUserId: string }) {
  const router = useRouter();
  const [users, setUsers] = useState<UserRow[]>(initialUsers);
  const [page, setPage] = useState(1);
  const pageSize = 12;
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const safePage = Math.min(page, Math.max(1, Math.ceil(users.length / pageSize)));
  const paginatedUsers = useMemo(
    () => users.slice((safePage - 1) * pageSize, safePage * pageSize),
    [users, safePage]
  );

  // Create user form state
  const [createForm, setCreateForm] = useState({
    username: "",
    email: "",
    name: "",
    password: "",
    role: "ADMIN" as Role,
  });

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const res = await createUserBySuperAdmin(createForm);
      if (res.error) {
        setError(res.error);
      } else {
        if (res.user) {
          setUsers((prev) => [res.user as UserRow, ...prev]);
          setPage(1);
        }
        setSuccess(`User @${createForm.username} created successfully!`);
        setShowCreateModal(false);
        setCreateForm({ username: "", email: "", name: "", password: "", role: "ADMIN" });
        router.refresh();
      }
    });
  };

  const handleRoleChange = (userId: string, newRole: Role) => {
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const res = await updateUserRole(userId, newRole);
      if (res.error) {
        setError(res.error);
      } else {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
        );
        setEditingUserId(null);
        setSuccess("Role updated successfully.");
      }
    });
  };

  const handleToggleStatus = (userId: string) => {
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const res = await toggleUserStatus(userId);
      if (res.error) {
        setError(res.error);
      } else {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, isActive: !u.isActive } : u))
        );
        setSuccess("User status toggled successfully.");
      }
    });
  };

  const getRoleBadge = (role: Role) => {
    switch (role) {
      case "SUPER_ADMIN":
        return "bg-purple-900/40 text-purple-300 border-purple-500/40";
      case "ADMIN":
        return "bg-[var(--ch-gold-500)]/20 text-[var(--ch-gold-400)] border-[var(--ch-gold-500)]/40";
      case "CONTENT_ADMIN":
        return "bg-blue-900/40 text-blue-300 border-blue-500/40";
      case "CORE_TEAM":
        return "bg-emerald-900/40 text-emerald-300 border-emerald-500/40";
      case "ORGANIZER":
        return "bg-orange-900/40 text-orange-300 border-orange-500/40";
      default:
        return "bg-gray-800 text-gray-300 border-gray-700";
    }
  };

  const getRoleLabel = (role: Role) => {
    return ALL_ROLES.find((r) => r.value === role)?.label || role;
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-sora text-2xl font-bold text-white flex items-center gap-2">
            <Shield className="text-[var(--ch-gold-500)]" /> Users & Roles Management
          </h1>
          <p className="text-gray-400 text-xs mt-1">
            Super Admin exclusive: assign administrative roles, manage permissions, and activate/deactivate accounts.
          </p>
        </div>

        <button
          onClick={() => {
            setError(null);
            setSuccess(null);
            setShowCreateModal(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs text-black bg-[var(--ch-gold-500)] hover:bg-[var(--ch-gold-400)] transition-colors self-start sm:self-auto"
        >
          <UserPlus size={15} /> Create User
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-950/50 border border-red-500/40 text-red-300 text-xs flex items-center gap-2">
          <AlertCircle size={15} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-3.5 rounded-xl bg-emerald-950/50 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle size={15} className="shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Users Table */}
      <div className="rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#14142B] text-gray-400 uppercase tracking-wider text-[10px] font-bold border-b border-[var(--ch-border)]">
              <tr>
                <th className="px-6 py-4">Username</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ch-border)]">
              {paginatedUsers.map((u) => {
                const isSelf = u.id === currentUserId;
                const isEditing = editingUserId === u.id;

                return (
                  <tr key={u.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4 font-mono font-semibold text-white">
                      @{u.username}
                      {u.name && <span className="block text-gray-500 font-sans text-[11px]">{u.name}</span>}
                    </td>
                    <td className="px-6 py-4 text-gray-300 font-mono">{u.email}</td>
                    <td className="px-6 py-4">
                      {isEditing ? (
                        <select
                          value={u.role}
                          disabled={isPending}
                          onChange={(e) => handleRoleChange(u.id, e.target.value as Role)}
                          className="bg-[#05050F] border border-[var(--ch-gold-500)] text-white text-xs rounded-lg px-2 py-1 outline-none"
                        >
                          {ALL_ROLES.map((r) => (
                            <option key={r.value} value={r.value}>
                              {r.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${getRoleBadge(
                            u.role
                          )}`}
                        >
                          {getRoleLabel(u.role)}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          u.isActive
                            ? "bg-emerald-950/60 text-emerald-300 border border-emerald-500/30"
                            : "bg-red-950/60 text-red-300 border border-red-500/30"
                        }`}
                      >
                        {u.isActive ? (
                          <>
                            <CheckCircle size={11} /> Active
                          </>
                        ) : (
                          <>
                            <XCircle size={11} /> Inactive
                          </>
                        )}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* Edit Role Toggle */}
                        <button
                          onClick={() => setEditingUserId(isEditing ? null : u.id)}
                          disabled={isPending || isSelf}
                          className="px-2.5 py-1 rounded-lg border border-white/10 hover:border-[var(--ch-gold-500)] text-gray-300 hover:text-white transition-colors disabled:opacity-40"
                          title={isSelf ? "Cannot change own role" : "Change user role"}
                        >
                          <Edit2 size={12} className="inline mr-1" />
                          {isEditing ? "Done" : "Edit"}
                        </button>

                        {/* Toggle Active / Inactive Status */}
                        <button
                          onClick={() => handleToggleStatus(u.id)}
                          disabled={isPending || isSelf}
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors disabled:opacity-40 ${
                            u.isActive
                              ? "border-red-500/30 text-red-400 hover:bg-red-500/10"
                              : "border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                          }`}
                          title={isSelf ? "Cannot deactivate own account" : u.isActive ? "Deactivate" : "Activate"}
                        >
                          {u.isActive ? "Deactivate" : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={safePage}
          pageSize={pageSize}
          totalItems={users.length}
          onPageChange={setPage}
        />
      </div>

      {/* Create User Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#0D0D1F] border border-[var(--ch-gold-500)]/40 p-6 text-white shadow-2xl">
            <h2 className="font-sora text-lg font-bold mb-1 flex items-center gap-2">
              <UserPlus className="text-[var(--ch-gold-500)]" size={18} /> Create New User
            </h2>
            <p className="text-gray-400 text-xs mb-4">
              Add a new account directly to the database with pre-assigned role permissions.
            </p>

            <form onSubmit={handleCreateUser} className="space-y-3.5">
              <div>
                <label className="block text-[11px] text-gray-400 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={createForm.name}
                  onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                />
              </div>

              <div>
                <label className="block text-[11px] text-gray-400 mb-1">Username</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. johndoe"
                  value={createForm.username}
                  onChange={(e) => setCreateForm({ ...createForm, username: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                />
              </div>

              <div>
                <label className="block text-[11px] text-gray-400 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. john@example.com"
                  value={createForm.email}
                  onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                />
              </div>

              <div>
                <label className="block text-[11px] text-gray-400 mb-1">Initial Password</label>
                <input
                  type="password"
                  required
                  placeholder="Minimum 6 characters"
                  value={createForm.password}
                  onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                />
              </div>

              <div>
                <label className="block text-[11px] text-gray-400 mb-1">Assigned Role</label>
                <select
                  value={createForm.role}
                  onChange={(e) => setCreateForm({ ...createForm, role: e.target.value as Role })}
                  className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                >
                  {ALL_ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--ch-border)]">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-lg text-xs text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2 rounded-lg font-bold text-xs text-black bg-[var(--ch-gold-500)] hover:bg-[var(--ch-gold-400)] disabled:opacity-50"
                >
                  {isPending ? "Creating..." : "Save User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

