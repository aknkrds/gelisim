export type ModuleNavItem = {
  key: string;
  label: string;
  path: string;
};

export const moduleNavItems: ModuleNavItem[] = [
  { key: "dashboard", label: "Dashboard", path: "/dashboard" },
  { key: "forms", label: "Takip Formları", path: "/forms" },
  { key: "crm", label: "CRM ve Müşteri", path: "/crm" },
  { key: "products", label: "Ürünler", path: "/products" },
  { key: "purchasing", label: "Satın Alma", path: "/purchasing" },
  { key: "inventory", label: "Depo-Stok", path: "/inventory" },
  { key: "bom", label: "Reçeteler", path: "/bom" },
  { key: "production", label: "Üretim-Kalite", path: "/production" },
  { key: "finance", label: "Finans-Muhasebe", path: "/finance" },
  { key: "hr", label: "İK", path: "/hr" },
  { key: "settings", label: "Ayarlar", path: "/settings" }
];

