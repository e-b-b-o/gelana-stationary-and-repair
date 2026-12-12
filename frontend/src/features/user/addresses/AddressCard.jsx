import { SquarePen, Trash2, MapPin, Building2, Home as HomeIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "../../../i18n/LanguageContext";

function AddressCard({ address, onEdit, onDelete, onSetDefault }) {
  const isDefault = address.isDefault;
  const { t } = useLanguage();

  const titleLower = address.title?.toLowerCase() || "";
  const Icon =
    titleLower.includes("office") || titleLower.includes("work")
      ? Building2
      : titleLower.includes("home")
      ? HomeIcon
      : MapPin;

  return (
    <div
      className={`relative bg-card border rounded-2xl p-5 sm:p-6 flex flex-col justify-between transition-all duration-200 ${
        isDefault
          ? "border-brand-accent-dark shadow-sm ring-1 ring-brand-accent-dark/50"
          : "border-border shadow-2xs hover:border-border-strong"
      }`}
    >
      {isDefault && (
        <Badge
          variant="accent"
          className="absolute top-4 right-4 text-[10px] uppercase tracking-wider"
        >
          {t("addressForm.defaultAddress")}
        </Badge>
      )}

      <div className="flex items-start gap-3.5 mb-4 pr-20">
        <div className="h-10 w-10 rounded-xl bg-secondary flex items-center justify-center text-primary shrink-0">
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <h4 className="text-base font-bold text-primary capitalize">
            {address.title || t("addressForm.address")}
          </h4>
          <div className="text-sm text-muted-foreground mt-1 space-y-0.5">
            <p>{address.address}</p>
            <p>
              {address.city}
              {address.postalCode ? `, ${address.postalCode}` : ""}
            </p>
            <p className="font-semibold text-primary">{address.country}</p>
          </div>
        </div>
      </div>

      <div className="mt-2 pt-3.5 border-t border-border flex items-center justify-between gap-3 flex-wrap">
        {!isDefault ? (
          <button
            type="button"
            onClick={() => onSetDefault(address.id)}
            className="text-xs font-semibold text-brand-accent-ink hover:underline cursor-pointer"
          >
            {t("addressForm.setAsDefault")}
          </button>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(address)}
            className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-1 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <SquarePen className="w-3.5 h-3.5" />
            <span>{t("addressForm.edit")}</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(address)}
            className="text-muted-foreground hover:text-red-600 transition-colors flex items-center gap-1 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t("addressForm.delete")}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default AddressCard;
