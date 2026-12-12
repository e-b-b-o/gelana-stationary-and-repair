import { useState, useEffect } from "react";
import { api } from "../../../lib/axios";
import { createProduct, updateProduct } from "../../products/productService";
import Spinner from "../../../ui/Spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { useLanguage } from "../../../i18n/LanguageContext";

const EMPTY_FORM = {
  name: "",
  description: "",
  category_id: "",
  price: "",
  stock_quantity: "",
  thumbnail_url: "",
  is_active: true,
};

export default function ProductFormModal({ product, onClose, onSaved }) {
  const isEditing = Boolean(product);
  const { t } = useLanguage();

  const [form, setForm] = useState(
    isEditing
      ? {
          name: product.name,
          description: product.description || "",
          category_id: String(product.category_id || ""),
          price: String(product.price),
          stock_quantity: String(product.stock),
          thumbnail_url: product.image || "",
          is_active: product.is_active,
        }
      : EMPTY_FORM
  );
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    api
      .get("/categories")
      .then((res) => setCategories(res.data))
      .catch(() => setServerError(t("adminExtra.failedToLoadCategories")));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  function validate() {
    const e = {};
    if (form.name.trim().length < 3) e.name = t("adminExtra.nameMin3");
    if (!form.category_id) e.category_id = t("adminExtra.categoryRequired");
    if (!form.price || Number(form.price) <= 0) e.price = t("adminExtra.priceGt0");
    if (
      form.stock_quantity === "" ||
      Number(form.stock_quantity) < 0 ||
      !Number.isInteger(Number(form.stock_quantity))
    )
      e.stock_quantity = t("adminExtra.stockNonNegative");
    return e;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setIsSaving(true);
    setServerError(null);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || undefined,
        category_id: Number(form.category_id),
        price: Number(form.price),
        stock_quantity: Number(form.stock_quantity),
        thumbnail_url: form.thumbnail_url.trim() || undefined,
        is_active: form.is_active,
      };

      if (isEditing) {
        await updateProduct(product.id, payload);
      } else {
        await createProduct(payload);
      }
      onSaved();
    } catch (err) {
      setServerError(err.message || t("adminExtra.failedToSaveProduct"));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !isSaving && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? t("adminExtra.editProduct") : t("adminExtra.addProduct")}
          </DialogTitle>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit}>
          {serverError && (
            <Alert variant="destructive">
              <AlertDescription>{serverError}</AlertDescription>
            </Alert>
          )}

          <Field label={t("admin.productName")} htmlFor="product-name" error={errors.name}>
            <Input
              id="product-name"
              value={form.name}
              onChange={set("name")}
              placeholder={t("adminExtra.productNamePh")}
            />
          </Field>

          <Field
            label={t("admin.productDescription")}
            htmlFor="product-description"
          >
            <Textarea
              id="product-description"
              value={form.description}
              onChange={set("description")}
              rows={3}
              placeholder={t("adminExtra.productDescPh")}
              className="resize-none"
            />
          </Field>

          <Field
            label={t("admin.productCategory")}
            htmlFor="product-category"
            error={errors.category_id}
          >
            <Select
              value={form.category_id}
              onValueChange={(value) =>
                setForm((f) => ({ ...f, category_id: value }))
              }
            >
              <SelectTrigger
                id="product-category"
                className={errors.category_id ? "border-destructive" : ""}
              >
                <SelectValue placeholder={t("adminExtra.selectCategoryPh")} />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field
              label={t("adminExtra.priceEtb")}
              htmlFor="product-price"
              error={errors.price}
            >
              <Input
                id="product-price"
                type="number"
                value={form.price}
                onChange={set("price")}
                placeholder="0.00"
              />
            </Field>
            <Field
              label={t("adminExtra.stockQuantity")}
              htmlFor="product-stock"
              error={errors.stock_quantity}
            >
              <Input
                id="product-stock"
                type="number"
                value={form.stock_quantity}
                onChange={set("stock_quantity")}
                placeholder="0"
              />
            </Field>
          </div>

          <Field label={t("adminExtra.imageUrl")} htmlFor="product-image">
            <Input
              id="product-image"
              value={form.thumbnail_url}
              onChange={set("thumbnail_url")}
              placeholder={t("adminExtra.imageUrlPh")}
            />
          </Field>

          <label className="flex items-center gap-3 cursor-pointer select-none pt-1">
            <Checkbox
              checked={form.is_active}
              onChange={(e) =>
                setForm((f) => ({ ...f, is_active: e.target.checked }))
              }
            />
            <span className="text-sm text-foreground font-medium">
              {t("adminExtra.activeVisible")}
            </span>
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="minimal" onClick={onClose} disabled={isSaving}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving && <Spinner size="sm" />}
              <span>
                {isSaving
                  ? t("adminExtra.saving")
                  : isEditing
                  ? t("adminExtra.saveChanges")
                  : t("adminExtra.createProduct")}
              </span>
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
