import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { MRT_ColumnDef } from "material-react-table";
import { Eye, Pencil, Trash2, Users } from "lucide-react";
import { idFilter, KitDetail, KitTable } from "@devopsthink/starterkit-table";
import type { KitTableProps } from "@devopsthink/starterkit-table";
import "./table.css";

type Account = {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Member" | "Viewer";
  status: "Active" | "Invited" | "Archived";
  seats: number;
  team: string;
  region: string;
  created: string;
  projects: { key: string; name: string; desc?: string }[];
};

const FIRST = ["Aarav", "Maya", "Liam", "Zara", "Noah", "Ivy", "Kabir", "Elena", "Omar", "Priya", "Lucas", "Sana"];
const LAST = ["Patel", "Chen", "Okafor", "Silva", "Novak", "Reyes", "Iyer", "Brandt", "Haddad", "Kim"];
const ROLES: Account["role"][] = ["Owner", "Admin", "Member", "Member", "Viewer"];
const STATUSES: Account["status"][] = ["Active", "Active", "Active", "Invited", "Archived"];
const TEAMS = ["Platform", "Growth", "Design", "Data", "Support"];
const REGIONS = ["EU-West", "US-East", "AP-South", "US-West"];

// Deterministic, so screenshots and docs stay stable between runs.
const accounts: Account[] = Array.from({ length: 48 }, (_, i) => {
  const first = FIRST[i % FIRST.length]!;
  const last = LAST[(i * 7) % LAST.length]!;
  return {
    id: `ACC-${String(1001 + i)}`,
    name: `${first} ${last}`,
    email: `${first}.${last}@example.com`.toLowerCase(),
    role: ROLES[i % ROLES.length]!,
    status: STATUSES[(i * 3) % STATUSES.length]!,
    seats: ((i * 13) % 40) + 1,
    team: TEAMS[i % TEAMS.length]!,
    region: REGIONS[(i * 5) % REGIONS.length]!,
    created: new Date(Date.UTC(2026, i % 12, (i % 27) + 1)).toISOString().slice(0, 10),
    projects:
      i % 4 === 0
        ? []
        : Array.from({ length: (i % 3) + 1 }, (_, j) => ({
            key: `${i}-${j}`,
            name: `Project ${String.fromCharCode(65 + ((i + j) % 26))}`,
            desc: j === 0 ? "Primary workspace" : undefined,
          })),
  };
});

const columns: MRT_ColumnDef<Account>[] = [
  { accessorKey: "id", header: "ID", size: 110, ...idFilter },
  { accessorKey: "name", header: "Name" },
  { accessorKey: "email", header: "Email" },
  {
    accessorKey: "role",
    header: "Role",
    filterVariant: "select",
    filterSelectOptions: ["Owner", "Admin", "Member", "Viewer"],
  },
  {
    accessorKey: "status",
    header: "Status",
    filterVariant: "select",
    filterSelectOptions: ["Active", "Invited", "Archived"],
  },
  { accessorKey: "seats", header: "Seats", size: 80 },
];

const wideColumns: MRT_ColumnDef<Account>[] = [
  ...columns,
  { accessorKey: "team", header: "Team" },
  { accessorKey: "region", header: "Region" },
  { accessorKey: "created", header: "Created" },
];

const rowActions = (row: Account) => [
  { label: "Open", to: `#/accounts/${row.id}`, icon: <Eye size={16} />, showLabel: true, primary: true },
  { label: "Edit", icon: <Pencil size={16} />, onClick: () => console.info("edit", row.id) },
  { label: "Delete", icon: <Trash2 size={16} />, onClick: () => console.info("delete", row.id) },
];

type Props = KitTableProps<Account>;

const meta = {
  title: "Components/KitTable",
  component: KitTable<Account>,
  decorators: [
    (Story) => (
      <div className="sb-kit-canvas">
        <Story />
      </div>
    ),
  ],
  args: {
    columns,
    data: accounts,
    getRowId: (r: Account) => r.id,
    noun: "accounts",
    searchPlaceholder: "Search accounts",
    rowActions,
    animation: true,
  },
  argTypes: {
    columns: { control: false },
    data: { control: false },
    getRowId: { control: false },
    rowActions: { control: false },
    bulkActions: { control: false },
    renderDetailPanel: { control: false },
    renderLink: { control: false },
    animation: {
      control: "boolean",
      description: "Kit animations: row fade-in, empty state, selection strip. Off also under OS reduce-motion.",
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          "Think Talent page-kit data table on material-react-table. Use the **Brand** and **Scheme** toolbar toggles to switch between Think / Elemetrik and light / dark.",
      },
    },
  },
} satisfies Meta<Props>;

export default meta;
type Story = StoryObj<Props>;

export const Default: Story = {};

export const ActionsAlignLeft: Story = {
  args: { actionsAlign: "left" },
};

export const BulkActions: Story = {
  args: {
    bulkActions: (rows, clear) => (
      <>
        <button type="button" className="skt-link-btn" onClick={() => console.info("archive", rows.map((r) => r.id))}>
          Archive {rows.length}
        </button>
        <button type="button" className="skt-link-btn" onClick={clear}>
          Clear selection
        </button>
      </>
    ),
  },
};

export const DetailPanel: Story = {
  args: {
    renderDetailPanel: (row) => (
      <KitDetail
        summary={`${row.name} · ${row.team} · ${row.region}`}
        items={row.projects}
        empty="No projects yet."
      />
    ),
  },
};

export const AllToolbarControls: Story = {
  args: {
    toolbar: { search: true, filters: true, columns: true, density: true, fullScreen: true },
  },
};

export const MinimalToolbar: Story = {
  args: {
    toolbar: { search: true, filters: false, columns: false },
  },
};

export const WideTable: Story = {
  name: "Wide (pinned actions)",
  args: { columns: wideColumns },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 720 }}>
        <Story />
      </div>
    ),
  ],
};

export const Loading: Story = {
  args: { isLoading: true, data: [] },
};

export const Empty: Story = {
  args: {
    data: [],
    emptyTitle: "No accounts yet",
    emptyHint: "Invite a teammate to get started.",
    emptyIcon: <Users size={28} />,
  },
};

/** Toggle `animation` in Controls. Search, page or click "Add account" to see rows fade in; sorting does not replay it. */
export const Animated: Story = {
  render: function AnimatedStory(args) {
    const [rows, setRows] = useState(args.data);
    const add = () =>
      setRows((r) => [{ ...r[0]!, id: `new-${r.length}`, name: `New account ${r.length + 1}` }, ...r]);
    return (
      <KitTable<Account>
        {...args}
        data={rows}
        bulkActions={(sel, clear) => (
          <button type="button" className="skt-link-btn" onClick={clear}>
            Done ({sel.length})
          </button>
        )}
        actions={
          <button type="button" className="skt-link-btn" onClick={add}>
            Add account
          </button>
        }
      />
    );
  },
};
