import { NextResponse } from "next/server";
import mongoose from "mongoose";
import type { SessionUser } from "@/types";

type CaseAccessRecord = {
  assignedOfficer?: unknown;
};

export function isCaseManager(user: SessionUser | null | undefined) {
  return user?.role === "case-manager";
}

export function isAdminUser(user: SessionUser | null | undefined) {
  return user?.role === "superadmin" || user?.role === "admin";
}

function toId(value: unknown): string | null {
  if (!value) return null;
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  if (typeof value === "object") {
    if ("_id" in value) return toId((value as { _id: unknown })._id);
    // Handle MongoDB ObjectId — prefer toHexString() over the .id getter
    // because ObjectId.id returns a raw Buffer whose .toString() is UTF-8, not hex.
    if (typeof (value as { toHexString?: () => string }).toHexString === "function") {
      return (value as { toHexString: () => string }).toHexString();
    }
    // Fallback: check constructor name for ObjectId
    if (
      typeof (value as { constructor?: { name?: string } }).constructor?.name === "string" &&
      (value as { constructor: { name: string } }).constructor.name === "ObjectId" &&
      typeof (value as { toString: () => string }).toString === "function"
    ) {
      return (value as { toString: () => string }).toString();
    }
    if ("toString" in value && typeof (value as { toString: () => string }).toString === "function") {
      const text = (value as { toString: () => string }).toString();
      return text === "[object Object]" ? null : text;
    }
  }
  return null;
}

export function canAccessCase(user: SessionUser, report: CaseAccessRecord) {
  if (!isCaseManager(user)) return true;

  // Build the assigned officer ID using multiple strategies for robustness
  const officer = report.assignedOfficer;
  let officerId: string | null = null;

  if (!officer) {
    officerId = null;
  } else if (typeof officer === "string") {
    officerId = officer;
  } else if (typeof officer === "object") {
    const obj = officer as Record<string, unknown>;
    // Populated User document — extract _id
    if (obj._id != null) {
      officerId = String(obj._id);
    } else if (typeof obj.toHexString === "function") {
      officerId = (obj as { toHexString: () => string }).toHexString();
    } else {
      officerId = toId(officer);
    }
  } else {
    officerId = toId(officer);
  }

  console.log("[canAccessCase]", {
    userId: user.id,
    userRole: user.role,
    officerId,
    rawAssignedOfficerType: typeof officer,
    rawAssignedOfficer: officer ? JSON.stringify(officer).slice(0, 200) : null,
  });

  return officerId === user.id;
}

export function caseAccessDeniedResponse() {
  return NextResponse.json(
    { message: "You can only access cases assigned to you." },
    { status: 403 },
  );
}

export function assignedCaseQuery(user: SessionUser) {
  if (!isCaseManager(user)) return {};
  return {
    assignedOfficer: mongoose.Types.ObjectId.isValid(user.id)
      ? new mongoose.Types.ObjectId(user.id)
      : user.id,
  };
}
