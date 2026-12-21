import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Users, UserPlus } from "lucide-react";
import { inviteMemberSchema } from "../validations/sellerSchemas";
import { sellerService } from "../services/sellerService";
import { FormField } from "../components/FormField";

export function BusinessTeamPage() {
  const [members, setMembers] = useState([]);
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(inviteMemberSchema),
    defaultValues: { role_title: "INVENTORY" },
  });

  const loadMembers = () => {
    setLoading(true);
    sellerService
      .getTeamMembers()
      .then((res) => setMembers(Array.isArray(res) ? res : []))
      .catch(() => setMembers([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadMembers();
  }, []);

  const onInvite = async (values) => {
    setServerError("");
    try {
      await sellerService.inviteTeamMember(values);
      reset();
      loadMembers();
    } catch (err) {
      setServerError(err.response?.data?.error?.message || "Could not add team member.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-bold text-slate-900">Invite Business Employee</h2>
        </div>

        {serverError && (
          <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onInvite)} className="grid sm:grid-cols-3 gap-4 items-end">
          <FormField id="member_email" label="Registered User Email" error={errors.email?.message}>
            <input
              id="member_email"
              type="email"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="staff@store.in"
              {...register("email")}
            />
          </FormField>
          <FormField id="role_title" label="Role" error={errors.role_title?.message}>
            <select id="role_title" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" {...register("role_title")}>
              <option value="MANAGER">Store Manager</option>
              <option value="INVENTORY">Inventory Staff</option>
              <option value="ORDERS">Order Fulfillment</option>
              <option value="FINANCE">Finance Viewer</option>
            </select>
          </FormField>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 rounded-lg bg-primary hover:bg-primary-hover text-white font-semibold text-sm h-10"
          >
            {isSubmitting ? "Adding..." : "Add Member"}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Users className="h-5 w-5 text-slate-700" />
          <h2 className="text-lg font-bold text-slate-900">Team Members</h2>
        </div>

        {loading ? (
          <div className="h-24 animate-pulse bg-slate-100 rounded-lg" />
        ) : members.length === 0 ? (
          <p className="text-sm text-slate-500">No team members found.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {members.map((m) => (
              <div key={m.id} className="py-3 flex items-center justify-between text-sm">
                <div>
                  <div className="font-medium text-slate-900">{m.full_name || m.user_email}</div>
                  <div className="text-xs text-slate-500">{m.user_email}</div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                  {m.role_title}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
