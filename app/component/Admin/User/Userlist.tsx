"use client";

import React from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  Pencil,
  Phone,
  Trash2,
  User,
  XCircle,
} from "lucide-react";

import type { UserData } from "./UserModal";

type UserListProps = {
  data: UserData[];
  onEdit: (user: UserData) => void;
  onDelete: (id: number) => void;
  deletingId?: number | null;
};

export default function Userlist({
  data,
  onEdit,
  onDelete,
  deletingId,
}: UserListProps) {
  const renderStatusBadge = (status: UserData["status"]) => {
    switch (status) {
      case "active":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-3 py-1.5 text-xs font-semibold text-green-700">
            <CheckCircle2 size={14} />
            Active
          </span>
        );

      case "pending":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-700">
            <Clock size={14} />
            Pending
          </span>
        );

      case "disabled":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-3 py-1.5 text-xs font-semibold text-red-700">
            <XCircle size={14} />
            Disabled
          </span>
        );

      default:
        return null;
    }
  };

  const renderRoleBadge = (role: UserData["role"]) => {
    const classes = {
      admin: "bg-purple-50 text-purple-700",
      manager: "bg-blue-50 text-blue-700",
      emitr: "bg-slate-100 text-slate-700",
    };

    return (
      <span
        className={`rounded-xl px-3 py-2 text-sm font-bold ${classes[role]}`}
      >
        {role.toUpperCase()}
      </span>
    );
  };

  const renderVerificationBadge = (
    verified: UserData["verified"]
  ) => {
    if (verified === "verified") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-green-200 px-3 py-1.5 text-sm font-medium text-green-700">
          <CheckCircle2 size={14} />
          Verified
        </span>
      );
    }

    if (verified === "rejected") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 text-sm font-medium text-red-700">
          <XCircle size={14} />
          Rejected
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 px-3 py-1.5 text-sm font-medium text-amber-700">
        <AlertCircle size={14} />
        Unverified
      </span>
    );
  };

  return (
    <div className="overflow-hidden rounded-xl   bg-white ">
      

      {/* Desktop */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-250">
          <thead>
            <tr className="bg-slate-50/80">
              <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                User
              </th>

              <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                Contact Info
              </th>

              <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                Role
              </th>

              <th className="px-6 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                Verification
              </th>

              <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-slate-500">
                Status
              </th>

              <th className="px-6 py-4 text-center text-xs font-bold uppercase tracking-wider text-slate-500">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {data.map((user, index) => {
              const isAdmin = user.role === "admin";
              const isDeleting = deletingId === user.id;

              return (
                <tr
                  key={user.id || index}
                  className="group border-b border-slate-100 transition-all hover:bg-blue-50/40"
                >
                  <td className="px-4 py-4 lg:px-6 lg:py-5">
                    <div className="flex items-center gap-4">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-r from-amber-400 to-orange-500 text-white">
                        <User size={18} />
                      </div>

                      <div>
                        <h3 className="font-semibold text-slate-800">
                          {user.name}
                        </h3>

                        <span className="text-xs text-slate-500">
                          ID #{user.id}
                        </span>

                        {user.role === "emitr" &&
                          user.emitra_kiosk_code && (
                            <p className="mt-1 text-xs font-medium text-blue-600">
                              Kiosk: {user.emitra_kiosk_code}
                            </p>
                          )}
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-4 lg:px-6 lg:py-5">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 text-sm text-slate-700">
                        <Phone
                          size={14}
                          className="text-slate-400"
                        />
                        {user.phone}
                      </div>

                      {user.email && (
                        <div className="flex items-center gap-2 text-sm text-slate-500">
                          <Mail
                            size={14}
                            className="text-slate-400"
                          />
                          {user.email}
                        </div>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-4 lg:px-6 lg:py-5">
                    {renderRoleBadge(user.role)}
                  </td>

                  <td className="px-4 py-4 lg:px-6 lg:py-5">
                    {renderVerificationBadge(user.verified)}
                  </td>

                  <td className="px-4 py-4 text-center lg:px-6 lg:py-5">
                    {renderStatusBadge(user.status)}
                  </td>

                  <td className="px-4 py-4 lg:px-6 lg:py-5">
                    <div className="flex justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(user)}
                        disabled={isAdmin || isDeleting}
                        title={
                          isAdmin
                            ? "Admin cannot be edited"
                            : "Edit user"
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (user.id) {
                            onDelete(user.id);
                          }
                        }}
                        disabled={
                          isAdmin ||
                          isDeleting ||
                          !user.id
                        }
                        title={
                          isAdmin
                            ? "Admin cannot be deleted"
                            : "Delete user"
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {isDeleting ? (
                          <Loader2
                            size={16}
                            className="animate-spin"
                          />
                        ) : (
                          <Trash2 size={16} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {data.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="py-16 text-center text-slate-500"
                >
                  No users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile */}
      <div className="divide-y divide-slate-200 md:hidden">
        {data.map((user, index) => {
          const isAdmin = user.role === "admin";
          const isDeleting = deletingId === user.id;

          return (
            <div
              key={user.id || index}
              className="p-5 transition hover:bg-slate-50"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-linear-to-r from-amber-400 to-orange-500 text-white">
                    <User size={18} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-slate-800">
                      {user.name}
                    </h3>

                    <p className="text-xs text-slate-500">
                      ID #{user.id}
                    </p>
                  </div>
                </div>

                {renderStatusBadge(user.status)}
              </div>

              <div className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">
                    Phone
                  </span>

                  <span className="font-medium text-slate-800">
                    {user.phone}
                  </span>
                </div>

                {user.email && (
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500">
                      Email
                    </span>

                    <span className="break-all text-right font-medium text-slate-700">
                      {user.email}
                    </span>
                  </div>
                )}

                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">
                    Role
                  </span>

                  <span className="font-medium uppercase">
                    {user.role}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-slate-500">
                    Verification
                  </span>

                  <span
                    className={
                      user.verified === "verified"
                        ? "font-medium text-green-600"
                        : user.verified === "rejected"
                          ? "font-medium text-red-600"
                          : "font-medium text-amber-600"
                    }
                  >
                    {user.verified === "verified"
                      ? "Verified"
                      : user.verified === "rejected"
                        ? "Rejected"
                        : "Unverified"}
                  </span>
                </div>

                {user.role === "emitr" &&
                  user.emitra_kiosk_code && (
                    <div className="flex justify-between gap-4">
                      <span className="text-slate-500">
                        Kiosk Code
                      </span>

                      <span className="font-medium text-blue-700">
                        {user.emitra_kiosk_code}
                      </span>
                    </div>
                  )}
              </div>

              <div className="mt-5 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => onEdit(user)}
                  disabled={isAdmin || isDeleting}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Pencil size={18} />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (user.id) {
                      onDelete(user.id);
                    }
                  }}
                  disabled={
                    isAdmin || isDeleting || !user.id
                  }
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600 hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {isDeleting ? (
                    <Loader2
                      size={18}
                      className="animate-spin"
                    />
                  ) : (
                    <Trash2 size={18} />
                  )}
                </button>
              </div>
            </div>
          );
        })}

        {data.length === 0 && (
          <div className="py-12 text-center text-slate-500">
            No users found
          </div>
        )}
      </div>
    </div>
  );
}