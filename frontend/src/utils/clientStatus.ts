export interface ClientStatusLike {
  status?: string;
  endDate?: string;
  renewalHistory?: Array<{ endDate?: string }>;
}

export interface ClientStatusInfo {
  isActive: boolean;
  label: "Active" | "Need to Renew" | "Expired" | "Inactive";
  colorClass: string;
  badgeClass: string;
}

const parseLocalDate = (dateStr?: string): Date | null => {
  if (!dateStr) return null;
  const trimmed = dateStr.trim();
  if (!trimmed) return null;

  // Handle YYYY-MM-DD in local timezone to avoid UTC off-by-one shifts
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    const d = new Date(year, month, day);
    return isNaN(d.getTime()) ? null : d;
  }

  const parsed = new Date(trimmed);
  if (isNaN(parsed.getTime())) return null;
  parsed.setHours(0, 0, 0, 0);
  return parsed;
};

export const getEffectiveEndDate = (client: ClientStatusLike): string => {
  let effectiveEndDate = client.endDate?.trim() || "";
  if (
    !effectiveEndDate &&
    Array.isArray(client.renewalHistory) &&
    client.renewalHistory.length > 0
  ) {
    const latest = [...client.renewalHistory]
      .reverse()
      .find((r) => r.endDate?.trim());
    if (latest?.endDate) effectiveEndDate = latest.endDate.trim();
  }
  return effectiveEndDate;
};

export const getClientStatusInfo = (
  client: ClientStatusLike
): ClientStatusInfo => {
  if ((client.status || "").trim().toLowerCase() === "inactive") {
    return {
      isActive: false,
      label: "Inactive",
      colorClass: "text-red-600 font-semibold",
      badgeClass: "bg-red-100 text-red-700",
    };
  }

  const effectiveEndDate = getEffectiveEndDate(client);
  const end = parseLocalDate(effectiveEndDate);

  if (!end) {
    return {
      isActive: false,
      label: "Inactive",
      colorClass: "text-red-600 font-semibold",
      badgeClass: "bg-red-100 text-red-700",
    };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil(
    (end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays < 0) {
    return {
      isActive: false,
      label: "Expired",
      colorClass: "text-red-600 font-semibold",
      badgeClass: "bg-red-100 text-red-700",
    };
  }

  if (diffDays <= 3) {
    return {
      isActive: true,
      label: "Need to Renew",
      colorClass: "text-yellow-600 font-semibold",
      badgeClass: "bg-yellow-100 text-yellow-800",
    };
  }

  return {
    isActive: true,
    label: "Active",
    colorClass: "text-green-600 font-semibold",
    badgeClass: "bg-green-100 text-green-700",
  };
};

export const isClientActive = (client: ClientStatusLike): boolean =>
  getClientStatusInfo(client).isActive;
