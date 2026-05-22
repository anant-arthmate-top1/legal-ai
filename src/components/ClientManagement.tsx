import {
  Building,
  Download,
  Edit,
  Loader2,
  Mail,
  MoreHorizontal,
  Phone,
  Plus,
  User,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { ClientBilling } from "./ClientBilling";
import { useUserContext } from "@/context/userContext";
import { useSession } from "next-auth/react";
import Header from "./ui/Header";
import Button from "./ui/Button";
import { Modal } from "./ui/Modal";
import { ModalButton, ModalFooter } from "./ui/ModalButton";
import { StatusDropdown } from "./ui/StatusDropdown";
import { Spinner } from "./Loader";

interface Client {
  id: string;
  name: string;
  email: string;
  phone_no?: string;
  organization?: string;
  billingAddress?: string;
  gstNumber?: string;
  defaultBillingRate?: number;
  paymentTerms?: string;
  createdAt: string;
  updatedAt: string;
  totalCases?: number;
  activeCases?: number;
  assignedLawyer?: string;
}

/** UI preview only — no API/DB. Off when NEXT_PUBLIC_USE_MOCK_CLIENT_DATA=false */
const USE_MOCK_CLIENT_DATA =
  process.env.NEXT_PUBLIC_USE_MOCK_CLIENT_DATA === "true" ||
  (process.env.NODE_ENV === "development" &&
    process.env.NEXT_PUBLIC_USE_MOCK_CLIENT_DATA !== "false");

const MOCK_NOW = "2026-01-15T00:00:00.000Z";

const MOCK_CLIENTS: Client[] = [
  {
    id: "mock-cl-01",
    name: "ABC Pvt Ltd",
    email: "legal@abc.co.in",
    phone_no: "+91 98100 12345",
    organization: "ABC Pvt Ltd",
    billingAddress: "Bandra Kurla Complex, Mumbai",
    gstNumber: "27AABCU9603R1ZM",
    defaultBillingRate: 7500,
    paymentTerms: "30 days",
    createdAt: MOCK_NOW,
    updatedAt: MOCK_NOW,
    totalCases: 12,
    activeCases: 4,
    assignedLawyer: "Adv. Mehta",
  },
  {
    id: "mock-cl-02",
    name: "Rahul Sharma",
    email: "rahul.s@gmail.com",
    phone_no: "+91 98765 43210",
    organization: "Individual",
    defaultBillingRate: 5000,
    paymentTerms: "15 days",
    createdAt: MOCK_NOW,
    updatedAt: MOCK_NOW,
    totalCases: 3,
    activeCases: 1,
    assignedLawyer: "Adv. Khanna",
  },
  {
    id: "mock-cl-03",
    name: "State of Haryana",
    email: "law@haryana.gov.in",
    phone_no: "+91 17226 12345",
    organization: "Government of Haryana",
    defaultBillingRate: 6000,
    paymentTerms: "45 days",
    createdAt: MOCK_NOW,
    updatedAt: MOCK_NOW,
    totalCases: 8,
    activeCases: 3,
    assignedLawyer: "Adv. Iyer",
  },
  {
    id: "mock-cl-04",
    name: "TechCorp India",
    email: "counsel@techcorp.in",
    phone_no: "+91 80405 11200",
    organization: "TechCorp India Pvt Ltd",
    defaultBillingRate: 8000,
    paymentTerms: "30 days",
    createdAt: MOCK_NOW,
    updatedAt: MOCK_NOW,
    totalCases: 6,
    activeCases: 2,
    assignedLawyer: "Adv. Iyer",
  },
  {
    id: "mock-cl-05",
    name: "Priya Singh",
    email: "priya.singh@outlook.com",
    phone_no: "+91 99201 88712",
    defaultBillingRate: 4500,
    paymentTerms: "7 days",
    createdAt: MOCK_NOW,
    updatedAt: MOCK_NOW,
    totalCases: 2,
    activeCases: 1,
    assignedLawyer: "Adv. Mehta",
  },
  {
    id: "mock-cl-06",
    name: "Verma Family",
    email: "verma.estate@gmail.com",
    phone_no: "+91 98882 22310",
    organization: "Verma Family Trust",
    createdAt: MOCK_NOW,
    updatedAt: MOCK_NOW,
    totalCases: 1,
    activeCases: 1,
    assignedLawyer: "Adv. Khanna",
  },
  {
    id: "mock-cl-07",
    name: "Greenfield Developers",
    email: "ops@greenfield.in",
    phone_no: "+91 73407 99812",
    organization: "Greenfield Developers",
    defaultBillingRate: 6500,
    paymentTerms: "30 days",
    createdAt: MOCK_NOW,
    updatedAt: MOCK_NOW,
    totalCases: 4,
    activeCases: 1,
    assignedLawyer: "Adv. Mehta",
  },
  {
    id: "mock-cl-08",
    name: "Sunrise Foods",
    email: "ip@sunrise.in",
    phone_no: "+91 95551 60017",
    organization: "Sunrise Foods Ltd",
    defaultBillingRate: 5500,
    paymentTerms: "30 days",
    createdAt: MOCK_NOW,
    updatedAt: MOCK_NOW,
    totalCases: 5,
    activeCases: 2,
    assignedLawyer: "Adv. Khanna",
  },
];

const basicClient = {
  name: "",
  email: "",
  phone_no: "",
  organization: "",
  billingAddress: "",
  gstNumber: "",
  defaultBillingRate: 5000,
  paymentTerms: "30 days",
};

const SORT_OPTIONS = [
  { value: "name-asc", label: "Name" },
  { value: "name-desc", label: "Name (Z–A)" },
];

const LAWYER_FILTER_OPTIONS = [
  { value: "all", label: "All Lawyers" },
  { value: "assigned", label: "Assigned" },
  { value: "unassigned", label: "Unassigned" },
];

const STATUS_FILTER_OPTIONS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
];

function getClientInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return (parts[0]?.slice(0, 2) ?? "CL").toUpperCase();
}

function getClientCode(index: number): string {
  return `CL-${String(index + 1).padStart(2, "0")}`;
}

function exportClientsToCsv(clients: Client[]) {
  const headers = ["Client ID", "Name", "Email", "Phone", "Organization"];
  const rows = clients.map((client, index) => [
    getClientCode(index),
    client.name,
    client.email,
    client.phone_no ?? "",
    client.organization ?? "",
  ]);
  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "clients.csv";
  link.click();
  URL.revokeObjectURL(url);
}

export function ClientManagement() {
  const [showNewClientModal, setShowNewClientModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const session = useSession();
  const { data } = session;
  const { userState } = useUserContext();
  const [loader, setLoader] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [clients, setClients] = useState<Client[]>([]);
  const [newClient, setNewClient] = useState<Partial<Client>>(basicClient);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [sortBy, setSortBy] = useState("name-asc");
  const [lawyerFilter, setLawyerFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [openActionsId, setOpenActionsId] = useState<string | null>(null);

  useEffect(() => {
    if (USE_MOCK_CLIENT_DATA) {
      setClients([...MOCK_CLIENTS]);
      setLoader(false);
      return;
    }

    const fetchClients = async () => {
      try {
        setLoader(true);
        const response = await fetch(`/api/user-clients?user_id=${data?.user.id}`);
        if (!response.ok) {
          throw new Error("Failed to fetch clients");
        }
        const result = await response.json();
        setClients([...result.clients]);
      } catch (error) {
        console.error("Error fetching clients:", error);
        toast.error("Failed to load clients");
      } finally {
        setLoader(false);
      }
    };

    if (data?.user?.id) {
      fetchClients();
    }
  }, [data?.user?.id]);

  const handleCreateClient = async () => {
    if (!newClient.name || !newClient.email) {
      toast.error("Please fill in all required fields");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newClient.email || "")) {
      toast.error("Please enter a valid email address");
      return;
    }

    setIsSubmitting(true);

    try {
      if (USE_MOCK_CLIENT_DATA) {
        const now = new Date().toISOString();
        const mockClient: Client = {
          id: isEditing ? newClient.id! : `mock-cl-${Date.now()}`,
          name: newClient.name!,
          email: newClient.email!,
          phone_no: newClient.phone_no,
          organization: newClient.organization,
          billingAddress: newClient.billingAddress,
          gstNumber: newClient.gstNumber,
          defaultBillingRate: newClient.defaultBillingRate,
          paymentTerms: newClient.paymentTerms,
          createdAt: now,
          updatedAt: now,
          totalCases: isEditing
            ? clients.find((c) => c.id === newClient.id)?.totalCases ?? 0
            : 0,
          activeCases: isEditing
            ? clients.find((c) => c.id === newClient.id)?.activeCases ?? 0
            : 0,
          assignedLawyer:
            userState.user?.name ?? userState.user?.email?.split("@")[0] ?? "Adv. Mehta",
        };

        setClients((prev) =>
          isEditing
            ? prev.map((c) => (c.id === mockClient.id ? mockClient : c))
            : [mockClient, ...prev]
        );
        setShowNewClientModal(false);
        setNewClient(basicClient);
        setIsEditing(false);
        toast.success(`Client ${isEditing ? "updated" : "created"} (preview only)`);
        return;
      }

      const url = isEditing
        ? `/api/user-clients?client_id=${newClient.id}`
        : `/api/user-clients`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newClient,
          userId: data?.user?.id,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Failed to ${isEditing ? "update" : "create"} client`);
      }

      const { client } = await response.json();

      setClients((prevClients) => {
        if (isEditing) {
          return prevClients.map((c) => (c.id === client.id ? client : c));
        }
        return [client, ...prevClients];
      });

      setShowNewClientModal(false);
      setNewClient(basicClient);
      setIsEditing(false);
      toast.success(`Client ${isEditing ? "updated" : "created"} successfully`);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : `Error ${isEditing ? "updating" : "creating"} client`;
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const sortedClients = useMemo(() => {
    const list = [...clients];
    list.sort((a, b) => {
      const cmp = a.name.localeCompare(b.name);
      return sortBy === "name-desc" ? -cmp : cmp;
    });
    return list;
  }, [clients, sortBy]);

  const displayedClients = useMemo(() => {
    return sortedClients.filter(() => {
      if (statusFilter === "active") return true;
      if (lawyerFilter === "all") return true;
      return true;
    });
  }, [sortedClients, statusFilter, lawyerFilter]);

  const openEditModal = (client: Client) => {
    setNewClient({
      id: client.id,
      name: client.name,
      email: client.email,
      phone_no: client.phone_no ?? "",
      organization: client.organization ?? "",
      billingAddress: client.billingAddress ?? "",
      gstNumber: client.gstNumber ?? "",
      defaultBillingRate: client.defaultBillingRate ?? 5000,
      paymentTerms: client.paymentTerms ?? "30 days",
    });
    setShowNewClientModal(true);
    setIsEditing(true);
    setOpenActionsId(null);
  };

  const closeClientModal = () => {
    setShowNewClientModal(false);
    setIsEditing(false);
    setNewClient(basicClient);
  };

  const totalActiveCases = clients.reduce((sum, c) => sum + (c.activeCases ?? 0), 0);

  return (
    <div className="flex h-full flex-col bg-background">
      {USE_MOCK_CLIENT_DATA && (
        <div className="border-b border-amber-200 bg-amber-50 px-6 py-2 text-center text-xs text-amber-900">
          Preview mode — showing sample data only (no database). Set{" "}
          <code className="rounded bg-amber-100 px-1">NEXT_PUBLIC_USE_MOCK_CLIENT_DATA=false</code>{" "}
          to use the real API.
        </div>
      )}
      <div className="border-b border-border bg-background px-6 py-6">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <Header
            headerTitle="Client Management"
            subTitle={`${clients.length} client${clients.length !== 1 ? "s" : ""} · ${totalActiveCases} active case${totalActiveCases !== 1 ? "s" : ""}`}
          />
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="md"
              onClick={() => exportClientsToCsv(displayedClients)}
              disabled={displayedClients.length === 0}
              icon={<Download className="h-4 w-4" />}
            >
              Export CSV
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() => setShowNewClientModal(true)}
              icon={<Plus className="h-4 w-4" />}
            >
              Add Client
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatusDropdown
            value={lawyerFilter}
            options={LAWYER_FILTER_OPTIONS.map((o) => ({
              value: o.value,
              label: o.label,
              className: "border-border bg-white text-text",
            }))}
            onChange={setLawyerFilter}
            ariaLabel="Filter by lawyer"
          />
          <StatusDropdown
            value={statusFilter}
            options={STATUS_FILTER_OPTIONS.map((o) => ({
              value: o.value,
              label: o.label,
              className:
                o.value === "active"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-border bg-white text-text",
            }))}
            onChange={setStatusFilter}
            ariaLabel="Filter by status"
          />
          <span className="text-xs text-muted">Sort:</span>
          <StatusDropdown
            value={sortBy}
            options={SORT_OPTIONS.map((o) => ({
              value: o.value,
              label: o.label,
              className: "border-border bg-white text-text",
            }))}
            onChange={setSortBy}
            ariaLabel="Sort clients"
          />
        </div>
      </div>

      <div className="flex-1 overflow-auto px-6 py-6">
        {loader ? (
          <div className="flex items-center justify-center py-24">
            <Spinner />
          </div>
        ) : displayedClients.length === 0 ? (
          <div className="rounded-xl border border-border bg-white py-16 text-center">
            <User className="mx-auto mb-4 h-12 w-12 text-muted" />
            <h3 className="mb-1 text-lg font-semibold text-text">No clients found</h3>
            <p className="mb-6 text-sm text-muted">
              Get started by adding your first client
            </p>
            <Button
              variant="primary"
              onClick={() => setShowNewClientModal(true)}
              icon={<Plus className="h-4 w-4" />}
            >
              Add Client
            </Button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-border bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border bg-background text-left text-xs font-semibold uppercase tracking-wide text-muted">
                    <th className="px-6 py-3">Client</th>
                    <th className="px-6 py-3">Contact</th>
                    <th className="px-6 py-3">Total Cases</th>
                    <th className="px-6 py-3">Active</th>
                    <th className="px-6 py-3">Assigned Lawyer</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {displayedClients.map((client, index) => (
                    <tr
                      key={client.id}
                      className="transition-colors hover:bg-background-dark/50"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                            {getClientInitials(client.name)}
                          </div>
                          <div className="min-w-0">
                            <div className="truncate font-medium text-text">
                              {client.name}
                            </div>
                            <div className="text-xs text-muted">
                              {getClientCode(index)}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-0.5 text-xs text-text">
                          <div className="flex items-center gap-1.5">
                            <Mail className="h-3.5 w-3.5 shrink-0 text-muted" />
                            <span className="truncate">{client.email}</span>
                          </div>
                          {client.phone_no && (
                            <div className="flex items-center gap-1.5 text-muted">
                              <Phone className="h-3.5 w-3.5 shrink-0" />
                              <span>{client.phone_no}</span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-text">
                        {client.totalCases ?? "—"}
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex min-w-[1.5rem] items-center justify-center rounded-md bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                          {client.activeCases ?? "—"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-text">
                        {client.assignedLawyer ?? "—"}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedClient(client)}
                          >
                            View Cases
                          </Button>
                          <div className="relative">
                            <button
                              type="button"
                              className="rounded-lg p-1.5 text-muted transition-colors hover:bg-background-dark hover:text-text"
                              aria-label="More actions"
                              onClick={() =>
                                setOpenActionsId((id) =>
                                  id === client.id ? null : client.id
                                )
                              }
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </button>
                            {openActionsId === client.id && (
                              <>
                                <div
                                  className="fixed inset-0 z-10"
                                  onClick={() => setOpenActionsId(null)}
                                />
                                <div className="absolute right-0 top-full z-20 mt-1 w-36 overflow-hidden rounded-xl border border-border bg-white p-1 shadow-lg">
                                  <button
                                    type="button"
                                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-text hover:bg-background-dark"
                                    onClick={() => openEditModal(client)}
                                  >
                                    <Edit className="h-3.5 w-3.5" />
                                    Edit client
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <Modal
        isOpen={showNewClientModal}
        onClose={closeClientModal}
        title={isEditing ? "Edit Client" : "Add New Client"}
        size="lg"
        contentClassName="max-h-[60vh] overflow-y-auto"
        footer={
          <ModalFooter className="border-t border-border bg-background px-0 pt-4">
            <ModalButton variant="secondary" onClick={closeClientModal} disabled={isSubmitting}>
              Cancel
            </ModalButton>
            <ModalButton variant="primary" onClick={handleCreateClient} disabled={isSubmitting}>
              {isSubmitting ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {isEditing ? "Saving..." : "Creating..."}
                </span>
              ) : isEditing ? (
                "Save Changes"
              ) : (
                "Create Client"
              )}
            </ModalButton>
          </ModalFooter>
        }
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="col-span-2">
            <h4 className="mb-3 text-sm font-semibold text-text">Basic Information</h4>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-text">
              Name <span className="text-error">*</span>
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={newClient.name}
                onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                className="w-full rounded-lg border border-border py-2 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Enter client name"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-text">Organization</label>
            <div className="relative">
              <Building className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={newClient.organization}
                onChange={(e) =>
                  setNewClient({ ...newClient, organization: e.target.value })
                }
                className="w-full rounded-lg border border-border py-2 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Enter organization name"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-text">
              Email <span className="text-error">*</span>
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="email"
                value={newClient.email}
                onChange={(e) => setNewClient({ ...newClient, email: e.target.value })}
                className="w-full rounded-lg border border-border py-2 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Enter email address"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-text">Phone</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="tel"
                value={newClient.phone_no}
                onChange={(e) =>
                  setNewClient({ ...newClient, phone_no: e.target.value })
                }
                className="w-full rounded-lg border border-border py-2 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Enter phone number"
              />
            </div>
          </div>

          <div className="col-span-2 border-t border-border pt-4">
            <h4 className="mb-3 text-sm font-semibold text-text">Billing Information</h4>
          </div>

          <div className="col-span-2">
            <label className="mb-1 block text-sm font-medium text-text">Billing Address</label>
            <textarea
              value={newClient.billingAddress}
              onChange={(e) =>
                setNewClient({ ...newClient, billingAddress: e.target.value })
              }
              className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Enter billing address"
              rows={3}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-text">GST Number</label>
            <input
              type="text"
              value={newClient.gstNumber}
              onChange={(e) => setNewClient({ ...newClient, gstNumber: e.target.value })}
              className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="e.g. 29ABCDE1234F1Z5"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-text">
              Default Billing Rate (₹/hr)
            </label>
            <input
              type="number"
              value={newClient.defaultBillingRate}
              onChange={(e) =>
                setNewClient({
                  ...newClient,
                  defaultBillingRate: parseInt(e.target.value) || 0,
                })
              }
              className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="e.g. 5000"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-text">Payment Terms</label>
            <select
              value={newClient.paymentTerms}
              onChange={(e) =>
                setNewClient({ ...newClient, paymentTerms: e.target.value })
              }
              className="w-full rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="Immediate">Immediate</option>
              <option value="7 days">7 days</option>
              <option value="15 days">15 days</option>
              <option value="30 days">30 days</option>
              <option value="45 days">45 days</option>
              <option value="60 days">60 days</option>
            </select>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={Boolean(selectedClient)}
        onClose={() => setSelectedClient(null)}
        title={selectedClient?.name}
        size="xl"
        contentClassName="max-h-[70vh] overflow-y-auto"
      >
        {selectedClient && (
          <div>
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <h4 className="mb-2 text-sm font-medium text-muted">Contact Information</h4>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-text">
                    <Mail className="h-4 w-4 text-muted" />
                    <span>{selectedClient.email}</span>
                  </div>
                  {selectedClient.phone_no && (
                    <div className="flex items-center gap-2 text-sm text-text">
                      <Phone className="h-4 w-4 text-muted" />
                      <span>{selectedClient.phone_no}</span>
                    </div>
                  )}
                  {selectedClient.organization && (
                    <div className="flex items-center gap-2 text-sm text-text">
                      <Building className="h-4 w-4 text-muted" />
                      <span>{selectedClient.organization}</span>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h4 className="mb-2 text-sm font-medium text-muted">Billing Information</h4>
                <div className="space-y-1 text-sm text-text">
                  {selectedClient.billingAddress && (
                    <div>
                      <span className="text-muted">Billing Address:</span>
                      <div className="ml-4">{selectedClient.billingAddress}</div>
                    </div>
                  )}
                  {selectedClient.gstNumber && (
                    <div>
                      <span className="text-muted">GST Number:</span>
                      <span className="ml-2">{selectedClient.gstNumber}</span>
                    </div>
                  )}
                  {selectedClient.defaultBillingRate && (
                    <div>
                      <span className="text-muted">Default Rate:</span>
                      <span className="ml-2">₹{selectedClient.defaultBillingRate}/hr</span>
                    </div>
                  )}
                  {selectedClient.paymentTerms && (
                    <div>
                      <span className="text-muted">Payment Terms:</span>
                      <span className="ml-2">{selectedClient.paymentTerms}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <ClientBilling
              clientId={selectedClient.id}
              clientName={selectedClient.name}
              clientorganization={selectedClient.organization}
              clientphone_no={selectedClient.phone_no}
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
