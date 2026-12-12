import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Plus, MapPin } from "lucide-react";
import { useAddress } from "./AddressContext";
import AddressCard from "./AddressCard";
import AddressForm from "./AddressForm";
import Spinner from "../../../ui/Spinner";
import { useLanguage } from "../../../i18n/LanguageContext";

function AddressList() {
  const {
    addresses,
    isLoading,
    error,
    createAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
  } = useAddress();
  const { t } = useLanguage();

  const [isAdding, setIsAdding] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [deletingAddress, setDeletingAddress] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [actionError, setActionError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddSubmit = async (data) => {
    setSubmitError("");
    setIsSubmitting(true);
    try {
      await createAddress(data);
      setIsAdding(false);
    } catch (err) {
      setSubmitError(err.message || t("addressList.failedToAdd"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async (data) => {
    setSubmitError("");
    setIsSubmitting(true);
    try {
      await updateAddress(editingAddress.id, data);
      setEditingAddress(null);
    } catch (err) {
      setSubmitError(err.message || t("addressList.failedToUpdate"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingAddress) return;
    setActionError("");
    setIsDeleting(true);
    try {
      await deleteAddress(deletingAddress.id);
      setDeletingAddress(null);
    } catch (err) {
      setDeletingAddress(null);
      setActionError(err.message || t("addressList.failedToDelete"));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSetDefault = async (id) => {
    setActionError("");
    try {
      await setDefaultAddress(id);
    } catch (err) {
      setActionError(err.message || t("addressList.failedToSetDefault"));
    }
  };

  if (isLoading && !addresses.length) {
    return (
      <div className="py-10 flex justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {error && <Alert variant="destructive">{error}</Alert>}
      {submitError && <Alert variant="destructive">{submitError}</Alert>}
      {actionError && <Alert variant="destructive">{actionError}</Alert>}

      {isAdding ? (
        <AddressForm
          onSubmit={handleAddSubmit}
          onCancel={() => {
            setIsAdding(false);
            setSubmitError("");
          }}
          isSubmitting={isSubmitting}
        />
      ) : editingAddress ? (
        <AddressForm
          initialData={editingAddress}
          onSubmit={handleEditSubmit}
          onCancel={() => {
            setEditingAddress(null);
            setSubmitError("");
          }}
          isSubmitting={isSubmitting}
        />
      ) : (
        <>
          {addresses.length === 0 ? (
            <div className="bg-secondary/50 border border-border-strong border-dashed rounded-2xl p-8 text-center flex flex-col items-center justify-center gap-3">
              <div className="w-12 h-12 bg-card border border-border rounded-full flex items-center justify-center text-primary">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-primary font-semibold">
                  {t("addressList.noAddressesYet")}
                </p>
                <p className="text-sm text-muted-foreground">
                  {t("addressList.addForCheckout")}
                </p>
              </div>
              <Button onClick={() => setIsAdding(true)} className="mt-2">
                <Plus className="w-4 h-4" />
                <span>{t("addressList.addFirstAddress")}</span>
              </Button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {addresses.map((addr) => (
                <AddressCard
                  key={addr.id}
                  address={addr}
                  onEdit={(a) => setEditingAddress(a)}
                  onDelete={(a) => setDeletingAddress(a)}
                  onSetDefault={handleSetDefault}
                />
              ))}

              <button
                type="button"
                onClick={() => setIsAdding(true)}
                className="flex flex-col items-center justify-center gap-2 bg-secondary/45 hover:bg-secondary border-2 border-dashed border-border-strong hover:border-brand-accent-dark text-muted-foreground hover:text-primary rounded-2xl p-6 transition-all duration-200 min-h-[160px] cursor-pointer"
              >
                <Plus className="w-7 h-7" />
                <span className="font-semibold text-sm">
                  {t("addressForm.addNewAddress")}
                </span>
              </button>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={!!deletingAddress}
        onOpenChange={(open) => !open && setDeletingAddress(null)}
        title={t("addressList.deleteTitle")}
        description={
          deletingAddress
            ? `"${deletingAddress.title || deletingAddress.address}" ${t(
                "addressList.willBeRemoved"
              )}`
            : undefined
        }
        confirmLabel={t("common.delete")}
        destructive
        loading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}

export default AddressList;
