export const PERMISSION_PAGE_KEYS = [
  "bookings",
  "inspections",
  "food_orders",
  "attendance",
  "inventory",
  "rooms",
  "staff",
  "food_menu",
  "party_menu",
  "gallery",
] as const;

export type PermissionPageKey =
  (typeof PERMISSION_PAGE_KEYS)[number];

export type PermissionAction =
  | "view"
  | "add"
  | "edit"
  | "delete";

export type PagePermission = {
  view: boolean;
  add: boolean;
  edit: boolean;
  delete: boolean;
};

export type PermissionMap = Record<
  PermissionPageKey,
  PagePermission
>;

export type PermissionRow = {
  pageKey: PermissionPageKey;
  pageName: string;
  route: string;
  description: string;
  view: boolean;
  add: boolean;
  edit: boolean;
  delete: boolean;
  supportsAdd: boolean;
  supportsEdit: boolean;
  supportsDelete: boolean;
  sortOrder: number;
};

export type PermissionInput = {
  pageKey?: unknown;
  view?: unknown;
  add?: unknown;
  edit?: unknown;
  delete?: unknown;
};

export type PermissionDefinition = {
  pageKey: PermissionPageKey;
  pageName: string;
  route: string;
  description: string;
  supportsAdd: boolean;
  supportsEdit: boolean;
  supportsDelete: boolean;
  sortOrder: number;
};

export const PERMISSION_DEFINITIONS: readonly PermissionDefinition[] = [
  {
    pageKey: "bookings",
    pageName: "Bookings",
    route: "/dashboard/bookings",
    description:
      "Manage room and event bookings, payments, and booking status.",
    supportsAdd: true,
    supportsEdit: true,
    supportsDelete: true,
    sortOrder: 1,
  },
  {
    pageKey: "inspections",
    pageName: "Inspections",
    route: "/dashboard/inspections",
    description:
      "View room inspections and update inspection results.",
    supportsAdd: false,
    supportsEdit: true,
    supportsDelete: false,
    sortOrder: 2,
  },
  {
    pageKey: "food_orders",
    pageName: "Food Orders",
    route: "/dashboard/food-orders",
    description:
      "Create, view, update, and remove food orders.",
    supportsAdd: true,
    supportsEdit: true,
    supportsDelete: true,
    sortOrder: 3,
  },
  {
    pageKey: "attendance",
    pageName: "Attendance",
    route: "/dashboard/attendance",
    description:
      "View attendance and update today's attendance records.",
    supportsAdd: false,
    supportsEdit: true,
    supportsDelete: false,
    sortOrder: 4,
  },
  {
    pageKey: "inventory",
    pageName: "Inventory",
    route: "/dashboard/inventory",
    description:
      "Manage inventory items, stock entries, and stock information.",
    supportsAdd: true,
    supportsEdit: true,
    supportsDelete: true,
    sortOrder: 5,
  },
  {
    pageKey: "rooms",
    pageName: "Rooms",
    route: "/dashboard/rooms",
    description:
      "Manage room details, operational state, and cleaning information.",
    supportsAdd: true,
    supportsEdit: true,
    supportsDelete: true,
    sortOrder: 6,
  },
  {
    pageKey: "staff",
    pageName: "Staff Management",
    route: "/dashboard/staff",
    description:
      "Manage resort employees and their staff records.",
    supportsAdd: true,
    supportsEdit: true,
    supportsDelete: true,
    sortOrder: 7,
  },
  {
    pageKey: "food_menu",
    pageName: "Food Menu",
    route: "/dashboard/food",
    description:
      "Manage menu items, prices, categories, and availability.",
    supportsAdd: true,
    supportsEdit: true,
    supportsDelete: true,
    sortOrder: 8,
  },
  {
    pageKey: "party_menu",
    pageName: "Party Menu",
    route: "/dashboard/party-menu",
    description:
      "Manage party menu items, categories, order and availability.",
    supportsAdd: true,
    supportsEdit: true,
    supportsDelete: true,
    sortOrder: 9,
  },
  {
    pageKey: "gallery",
    pageName: "Gallery",
    route: "/dashboard/gallery",
    description:
      "View, upload, and remove gallery images.",
    supportsAdd: true,
    supportsEdit: false,
    supportsDelete: true,
    sortOrder: 10,
  },
] as const;

const PERMISSION_DEFINITION_MAP =
  new Map<PermissionPageKey, PermissionDefinition>(
    PERMISSION_DEFINITIONS.map(
      (definition) => [
        definition.pageKey,
        definition,
      ],
    ),
  );

export const isPermissionPageKey = (
  value: unknown,
): value is PermissionPageKey =>
  PERMISSION_PAGE_KEYS.includes(
    String(value) as PermissionPageKey,
  );

export const getPermissionDefinition = (
  value: unknown,
): PermissionDefinition | null => {
  if (!isPermissionPageKey(value)) {
    return null;
  }

  return (
    PERMISSION_DEFINITION_MAP.get(value) ||
    null
  );
};

const toBoolean = (
  value: unknown,
): boolean =>
  value === true ||
  value === 1 ||
  value === "1" ||
  String(value).trim().toLowerCase() ===
    "true";

export const normalizePermissionInput = (
  input: PermissionInput,
  definition: PermissionDefinition,
): PagePermission => {
  const view = toBoolean(input.view);

  return {
    view,
    add:
      view &&
      definition.supportsAdd &&
      toBoolean(input.add),
    edit:
      view &&
      definition.supportsEdit &&
      toBoolean(input.edit),
    delete:
      view &&
      definition.supportsDelete &&
      toBoolean(input.delete),
  };
};

export const createEmptyPermissionMap =
  (): PermissionMap =>
    Object.fromEntries(
      PERMISSION_PAGE_KEYS.map(
        (pageKey) => [
          pageKey,
          {
            view: false,
            add: false,
            edit: false,
            delete: false,
          },
        ],
      ),
    ) as PermissionMap;
