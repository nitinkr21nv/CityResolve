export interface Location {
  type: "Point";
  coordinates: [number, number];
  address: string;
}

export interface StatusHistoryEntry {
  status: string;
  note?: string;
  updatedAt: string;
}

export interface Issue {
  _id: string;
  referenceId?: string;
  title: string;
  description: string;
  category?: string;
  priority?: "low" | "medium" | "high" | "urgent";
  status: "open" | "in-progress" | "in_progress" | "resolved" | "closed";
  images: string[];
  createdById?: string;
  createdByType: "user" | "anonymous" | "guest";
  createdByName: string;
  location: Location;
  isDemo?: boolean;
  statusHistory?: StatusHistoryEntry[];
  createdAt?: string;
  updatedAt?: string;
}

export interface IssueContextType {
  issues: Issue[];
  loading: boolean;
  refreshIssues: () => Promise<void>;
}
