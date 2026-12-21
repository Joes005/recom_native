import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserCheck, Building2 } from "lucide-react";
import { businessSellerSchema, individualSellerSchema } from "../validations/sellerSchemas";
import { sellerService } from "../services/sellerService";
import { useAuth } from "../context/AuthContext";
import { FormField } from "../components/FormField";

export function SellerOnboardingPage() {
  const [mode, setMode] = useState("INDIVIDUAL");
  const [serverError, setServerError] = useState("");
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const indForm = useForm({
    resolver: zodResolver(individualSellerSchema),
    defaultValues: { state: "Tamil Nadu", city: "Chennai" },
  });

  const bizForm = useForm({
    resolver: zodResolver(businessSellerSchema),
    defaultValues: { business_type: "RESELLER", state: "Tamil Nadu", city: "Chennai" },
  });

  const onSubmitIndividual = async (values) => {
    setServerError("");
    try {
      await sellerService.registerIndividual(values);
      await refreshUser();
      navigate("/seller", { replace: true });
    } catch (err) {
      setServerError(err.response?.data?.error?.message || "Failed to register seller profile.");
    }
  };

  const onSubmitBusiness = async (values) => {
    setServerError("");
    try {
      await sellerService.registerBusiness(values);
      await refreshUser();
      navigate("/seller", { replace: true });
    } catch (err) {
      setServerError(err.response?.data?.error?.message || "Failed to register business store.");
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-slate-900">Start Selling on ReCommerce</h1>
        <p className="text-sm text-slate-600">
          Choose an Individual (C2C) account for personal items or a Business (B2C) store for
          resellers &amp; refurbishers.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => setMode("INDIVIDUAL")}
          className={`p-5 rounded-xl border text-left transition-all ${
            mode === "INDIVIDUAL"
              ? "border-primary bg-teal-50/50 ring-2 ring-primary/20"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <UserCheck className="h-5 w-5 text-primary mb-2" />
          <div className="font-semibold text-slate-900 text-sm">Individual Seller (C2C)</div>
          <p className="text-xs text-slate-600 mt-1">Sell personal pre-owned gadgets, furniture, or books.</p>
        </button>

        <button
          type="button"
          onClick={() => setMode("BUSINESS")}
          className={`p-5 rounded-xl border text-left transition-all ${
            mode === "BUSINESS"
              ? "border-primary bg-teal-50/50 ring-2 ring-primary/20"
              : "border-slate-200 bg-white hover:border-slate-300"
          }`}
        >
          <Building2 className="h-5 w-5 text-primary mb-2" />
          <div className="font-semibold text-slate-900 text-sm">Business Store (B2C)</div>
          <p className="text-xs text-slate-600 mt-1">Branded store, multi-employee access, bulk inventory &amp; analytics.</p>
        </button>
      </div>

      {serverError && (
        <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-medium text-red-700">
          {serverError}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        {mode === "INDIVIDUAL" ? (
          <form onSubmit={indForm.handleSubmit(onSubmitIndividual)} className="space-y-4">
            <FormField id="display_name" label="Seller Display Name" error={indForm.formState.errors.display_name?.message}>
              <input
                id="display_name"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm"
                placeholder="Karthik S."
                {...indForm.register("display_name")}
              />
            </FormField>
            <div className="grid sm:grid-cols-2 gap-4">
              <FormField id="ind_city" label="City" error={indForm.formState.errors.city?.message}>
                <input id="ind_city" className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm" {...indForm.register("city")} />
              </FormField>
              <FormField id="ind_state" label="State" error={indForm.formState.errors.state?.message}>
                <input id="ind_state" className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm" {...indForm.register("state")} />
              </FormField>
            </div>
            <button
              type="submit"
              disabled={indForm.formState.isSubmitting}
              className="px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-white font-semibold text-sm"
            >
              {indForm.formState.isSubmitting ? "Creating..." : "Create Individual Seller Profile"}
            </button>
          </form>
        ) : (
          <form onSubmit={bizForm.handleSubmit(onSubmitBusiness)} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <FormField id="legal_name" label="Legal Business Name" error={bizForm.formState.errors.legal_name?.message}>
                <input id="legal_name" className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm" placeholder="Chennai Refurb Pvt Ltd" {...bizForm.register("legal_name")} />
              </FormField>
              <FormField id="store_name" label="Public Store Name" error={bizForm.formState.errors.store_name?.message}>
                <input id="store_name" className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm" placeholder="Chennai Refurb Store" {...bizForm.register("store_name")} />
              </FormField>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <FormField id="business_type" label="Business Type" error={bizForm.formState.errors.business_type?.message}>
                <select id="business_type" className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm" {...bizForm.register("business_type")}>
                  <option value="RESELLER">Reseller</option>
                  <option value="REFURBISHER">Refurbisher</option>
                  <option value="RETAILER">Retailer</option>
                </select>
              </FormField>
              <FormField id="gstin" label="GSTIN (Optional)" error={bizForm.formState.errors.gstin?.message}>
                <input id="gstin" className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm uppercase font-mono" placeholder="33ABCDE1234F1Z5" {...bizForm.register("gstin")} />
              </FormField>
              <FormField id="pan" label="PAN (Optional)" error={bizForm.formState.errors.pan?.message}>
                <input id="pan" className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm uppercase font-mono" placeholder="ABCDE1234F" {...bizForm.register("pan")} />
              </FormField>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <FormField id="biz_city" label="City" error={bizForm.formState.errors.city?.message}>
                <input id="biz_city" className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm" {...bizForm.register("city")} />
              </FormField>
              <FormField id="biz_state" label="State" error={bizForm.formState.errors.state?.message}>
                <input id="biz_state" className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm" {...bizForm.register("state")} />
              </FormField>
            </div>
            <button
              type="submit"
              disabled={bizForm.formState.isSubmitting}
              className="px-5 py-2.5 rounded-lg bg-primary hover:bg-primary-hover text-white font-semibold text-sm"
            >
              {bizForm.formState.isSubmitting ? "Creating Store..." : "Create Business Store"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
