import { useState } from "react";
import type { ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { MRT_ColumnDef, MRT_Row } from "material-react-table";
import {
  EditableCell,
  editableColumn,
  idFilter,
  KitTable,
  singleLine,
  useEditableCell,
} from "@devopsthink/starterkit-table";
import "./table.css";

type Category = { id: string; name: string; owner: string; description: string; email: string };

const NAMES = ["Assessments", "Onboarding", "Leadership", "Compliance", "Coding tests", "Soft skills", "Sales", "Support"];
const OWNERS = ["Aarav Patel", "Maya Chen", "Liam Okafor", "Zara Silva", "Noah Novak", "", "Ivy Reyes", "Omar Haddad"];

// Deterministic, so screenshots stay stable between runs.
const seed: Category[] = NAMES.map((name, i) => ({
  id: `CAT-${101 + i}`,
  name,
  owner: OWNERS[i]!,
  description: i % 3 === 2 ? "" : `${name} content for every business unit.\nReviewed each quarter.`,
  email: `${name.toLowerCase().replace(/\s+/g, ".")}@example.com`,
}));

/** Rows in state plus a visible log of every save, so the page shows what the callbacks receive. */
function useRows() {
  const [rows, setRows] = useState(seed);
  const [log, setLog] = useState<string[]>([]);
  const note = (line: string) => setLog((l) => [line, ...l].slice(0, 6));
  const patch = (row: MRT_Row<Category>, change: Partial<Category>) => {
    setRows((r) => r.map((c) => (c.id === row.original.id ? { ...c, ...change } : c)));
    note(`onSave ${row.original.id} ${JSON.stringify(change)}`);
  };
  return { rows, log, note, patch };
}

function SaveLog({ lines }: { lines: string[] }) {
  return (
    <pre className="sb-edit-log" aria-live="polite">
      {lines.length ? lines.join("\n") : "Double-click a cell with the info icon in its header. Saves show up here."}
    </pre>
  );
}

function Frame({ children, log }: { children: ReactNode; log: string[] }) {
  return (
    <>
      {children}
      <SaveLog lines={log} />
    </>
  );
}

const idColumn: MRT_ColumnDef<Category> = { accessorKey: "id", header: "ID", size: 100, enableEditing: false, ...idFilter };
const emailColumn: MRT_ColumnDef<Category> = { accessorKey: "email", header: "Contact", enableEditing: false };

type Args = { canEdit: boolean };

const meta = {
  title: "Components/EditableCell",
  decorators: [
    (Story) => (
      <div className="sb-kit-canvas">
        <Story />
      </div>
    ),
  ],
  args: { canEdit: true },
  argTypes: {
    canEdit: { control: "boolean", description: "Only in **Permission gated**: the user's edit right." },
  },
  parameters: {
    controls: { include: [] },
    docs: {
      description: {
        component: [
          "Double-click-to-edit cells for `KitTable` (`@devopsthink/starterkit-table` **0.6.0**).",
          "",
          "- `useEditableCell({ getValue, onSave, onBlank?, normalize?, textFieldProps? })` returns the column's `muiEditTextFieldProps`. Enter or click away saves, Esc cancels. An unchanged value makes no call; a blank one calls `onBlank` and keeps the old value when `onBlank` is given. After every blur the saved value goes back into MRT's value cache, so a rejected edit never stays on screen.",
          "- `editableColumn({ headerHint, editProps })` adds the header info icon (hover or focus opens the hint) and marks the cell for the overlay.",
          "- `EditableCell` puts a *Double-click to edit* tooltip over the whole cell.",
          "",
          "Set `enableEditing` and `editDisplayMode=\"cell\"` on `<KitTable>` and `enableEditing: false` on every other column.",
          "Use the **Brand** and **Scheme** toolbar toggles to check Think / Elemetrik and light / dark.",
        ].join("\n"),
      },
    },
  },
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

/** A required name (blank is rejected) and an owner that may be cleared. */
export const Basic: Story = {
  render: function BasicStory() {
    const { rows, log, note, patch } = useRows();
    const editName = useEditableCell<Category>({
      getValue: (row) => row.original.name,
      onBlank: (row) => note(`onBlank ${row.original.id}: a name is required, kept "${row.original.name}"`),
      onSave: (row, name) => patch(row, { name }),
    });
    const editOwner = useEditableCell<Category>({
      getValue: (row) => row.original.owner,
      textFieldProps: { placeholder: "No owner" },
      onSave: (row, owner) => patch(row, { owner }),
    });
    const columns: MRT_ColumnDef<Category>[] = [
      idColumn,
      {
        accessorKey: "name",
        header: "Category",
        ...editableColumn({
          headerHint: "Double-click a name to edit it. Press Enter or click away to save, Esc to cancel.",
          editProps: editName,
        }),
        Cell: ({ row }) => (
          <EditableCell hint="Double-click to edit">
            <strong>{row.original.name}</strong>
          </EditableCell>
        ),
      },
      {
        accessorKey: "owner",
        header: "Owner",
        ...editableColumn({ headerHint: "Double-click to change the owner. Leave it empty to clear it.", editProps: editOwner }),
        Cell: ({ row }) => <EditableCell hint="Double-click to edit">{row.original.owner || "—"}</EditableCell>,
      },
      emailColumn,
    ];
    return (
      <Frame log={log}>
        <KitTable<Category>
          columns={columns}
          data={rows}
          getRowId={(r) => r.id}
          noun="categories"
          enableEditing
          editDisplayMode="cell"
        />
      </Frame>
    );
  },
};

/**
 * A one-line name edited in a roomy field (`normalize: singleLine` turns line breaks into spaces) and a
 * multiline description. Shift+Enter adds a line; Enter or click away saves.
 */
export const MultilineNameAndDescription: Story = {
  name: "Multiline name and description",
  render: function MultilineStory() {
    const { rows, log, note, patch } = useRows();
    const editName = useEditableCell<Category>({
      getValue: (row) => row.original.name,
      normalize: singleLine,
      onBlank: (row) => note(`onBlank ${row.original.id}: a name is required`),
      onSave: (row, name) => patch(row, { name }),
      textFieldProps: { multiline: true, minRows: 2, maxRows: 4 },
    });
    const editDesc = useEditableCell<Category>({
      getValue: (row) => row.original.description,
      onSave: (row, description) => patch(row, { description }),
      textFieldProps: { multiline: true, minRows: 5, maxRows: 12 },
    });
    const columns: MRT_ColumnDef<Category>[] = [
      idColumn,
      {
        accessorKey: "name",
        header: "Category",
        size: 220,
        ...editableColumn({
          headerHint: "Double-click a name to edit it. It stays on one line. Enter or click away saves, Esc cancels.",
          editProps: editName,
        }),
        Cell: ({ row }) => (
          <EditableCell hint="Double-click to edit">
            <strong>{row.original.name}</strong>
          </EditableCell>
        ),
      },
      {
        accessorKey: "description",
        header: "Description",
        size: 360,
        minSize: 280,
        enableSorting: false,
        ...editableColumn({
          headerHint: "Double-click a description to edit it. Shift+Enter adds a line; Enter or click away saves, Esc cancels.",
          editProps: editDesc,
        }),
        Cell: ({ row }) => (
          <EditableCell hint="Double-click to edit">
            <span className="pk-cell-muted">{row.original.description || "—"}</span>
          </EditableCell>
        ),
      },
    ];
    return (
      <Frame log={log}>
        <KitTable<Category>
          columns={columns}
          data={rows}
          getRowId={(r) => r.id}
          noun="categories"
          enableEditing
          editDisplayMode="cell"
        />
      </Frame>
    );
  },
};

/**
 * Turn **canEdit** off in Controls: the column is read-only and shows no hints. A hint is a promise;
 * only spread `editableColumn(...)` and wrap in `EditableCell` when the user may edit.
 */
export const PermissionGated: Story = {
  name: "Permission gated",
  parameters: { controls: { include: ["canEdit"] } },
  render: function PermissionStory({ canEdit }) {
    const { rows, log, note, patch } = useRows();
    const editName = useEditableCell<Category>({
      getValue: (row) => row.original.name,
      onBlank: (row) => note(`onBlank ${row.original.id}: a name is required`),
      onSave: (row, name) => patch(row, { name }),
    });
    const columns: MRT_ColumnDef<Category>[] = [
      idColumn,
      {
        accessorKey: "name",
        header: "Category",
        enableEditing: canEdit,
        ...(canEdit && editableColumn({ headerHint: "Double-click a name to edit it.", editProps: editName })),
        Cell: ({ row }) => {
          const name = <strong>{row.original.name}</strong>;
          return canEdit ? <EditableCell hint="Double-click to edit">{name}</EditableCell> : name;
        },
      },
      { ...emailColumn },
    ];
    return (
      <Frame log={log}>
        <KitTable<Category>
          key={String(canEdit)}
          columns={columns}
          data={rows}
          getRowId={(r) => r.id}
          noun="categories"
          enableEditing
          editDisplayMode="cell"
        />
      </Frame>
    );
  },
};

/**
 * The contact cell holds a link, so it gets no `EditableCell` overlay (it would cover the link). The
 * header hint alone tells the user the column is editable.
 */
export const HeaderHintOnly: Story = {
  name: "Header hint only (cell with a link)",
  render: function HeaderOnlyStory() {
    const { rows, log, note, patch } = useRows();
    const editEmail = useEditableCell<Category>({
      getValue: (row) => row.original.email,
      onSave: (row, email) => patch(row, { email }),
      onBlank: (row) => note(`onBlank ${row.original.id}: an address is required`),
      textFieldProps: { type: "email" },
    });
    const columns: MRT_ColumnDef<Category>[] = [
      idColumn,
      { accessorKey: "name", header: "Category", enableEditing: false },
      {
        accessorKey: "email",
        header: "Contact",
        ...editableColumn({
          headerHint: "Double-click the space beside an address to edit it. The link still opens mail.",
          editProps: editEmail,
        }),
        Cell: ({ row }) => <a href={`mailto:${row.original.email}`}>{row.original.email}</a>,
      },
    ];
    return (
      <Frame log={log}>
        <KitTable<Category>
          columns={columns}
          data={rows}
          getRowId={(r) => r.id}
          noun="categories"
          enableEditing
          editDisplayMode="cell"
        />
      </Frame>
    );
  },
};
