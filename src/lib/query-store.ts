import { apiRequest } from "@/lib/api-client";
import type { QueryStatus, StoredQuery } from "@/types";

export type { QueryStatus, StoredQuery };

export async function saveQuery(
  input: Pick<StoredQuery, "name" | "email" | "organization" | "category" | "message">,
): Promise<StoredQuery> {
  const data = await apiRequest<{ query: StoredQuery }>("/api/queries", {
    method: "POST",
    body: input,
  });
  return data.query;
}

export async function listQueries(): Promise<StoredQuery[]> {
  const data = await apiRequest<{ queries: StoredQuery[] }>("/api/queries");
  return data.queries;
}

export async function updateQueryStatus(id: string, status: QueryStatus): Promise<StoredQuery> {
  const data = await apiRequest<{ query: StoredQuery }>(`/api/queries/${id}`, {
    method: "PATCH",
    body: { status },
  });
  return data.query;
}
