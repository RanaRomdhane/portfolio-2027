import AdminApp from "@/components/admin/AdminApp";

export default function AdminPage() {
  return <AdminApp adminEmail={(process.env.ADMIN_EMAIL || "").toLowerCase()} />;
}
