import { useState, useEffect } from "react";
import { api } from "../../../lib/axios";
import Spinner from "../../../ui/Spinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { Plus, SquarePen, Trash2, X } from "lucide-react";
import { useLanguage } from "../../../i18n/LanguageContext";

// Small inline form used by both Add and Edit dialogs
function CategoryForm({ initialName = "", submitLabel, onSubmit, onCancel }) {
  const [name, setName] = useState(initialName);
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const { t } = useLanguage();

  async function handleSubmit(e) {
    e.preventDefault();
    if (name.trim().length < 3) {
      setError(t("adminExtra.categoryNameMin3"));
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      await onSubmit(name.trim());
    } catch (err) {
      setError(err.message || t("adminExtra.failedToSaveCategory"));
      setIsSaving(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <Field label={t("adminExtra.categoryName")} htmlFor="category-name">
        <Input
          id="category-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t("adminExtra.categoryNamePh")}
          autoFocus
        />
      </Field>
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="minimal" onClick={onCancel} disabled={isSaving}>
          {t("common.cancel")}
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving && <Spinner size="sm" />}
          {isSaving ? t("adminExtra.saving") : submitLabel}
        </Button>
      </div>
    </form>
  );
}

export default function CategoriesManagement() {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  // modal: null | { mode: "add" } | { mode: "edit", category } | { mode: "delete", category }
  const [modal, setModal] = useState(null);
  const { t } = useLanguage();

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await api.get("/categories");
        if (!cancelled) {
          setCategories(response.data);
          setLoadError(null);
        }
      } catch {
        if (!cancelled) setLoadError(t("adminExtra.failedToLoadCategories"));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  const refresh = () => setRefreshKey((k) => k + 1);

  async function handleCreate(name) {
    await api.post("/categories", { name });
    setModal(null);
    refresh();
  }

  async function handleUpdate(name) {
    await api.patch(`/categories/${modal.category.id}`, { name });
    setModal(null);
    refresh();
  }

  async function handleDelete() {
    setActionError(null);
    setIsDeleting(true);
    try {
      await api.delete(`/categories/${modal.category.id}`);
      setModal(null);
      refresh();
    } catch (err) {
      // e.g. "Cannot delete a category that still has products"
      setActionError(err.message || t("adminExtra.failedToDeleteCategory"));
      setModal(null);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-primary">{t("admin.categories")}</h1>
          <p className="text-muted-foreground">{t("adminExtra.organizeCategories")}</p>
        </div>
        <Button onClick={() => setModal({ mode: "add" })}>
          <Plus className="w-5 h-5" />
          {t("adminExtra.addCategory")}
        </Button>
      </div>

      {/* ACTION ERROR (dismissible, table stays visible) */}
      {actionError && (
        <Alert variant="destructive">
          <AlertDescription className="flex-1">{actionError}</AlertDescription>
          <button
            onClick={() => setActionError(null)}
            aria-label={t("adminExtra.dismiss")}
            className="shrink-0 hover:opacity-70"
          >
            <X className="w-4 h-4" />
          </button>
        </Alert>
      )}

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner size="lg" />
        </div>
      ) : loadError ? (
        <Alert variant="destructive">
          <AlertDescription>{loadError}</AlertDescription>
        </Alert>
      ) : (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <Table className="whitespace-nowrap">
              <TableHeader className="bg-gray-50 border-b border-gray-200">
                <TableRow>
                  <TableHead className="px-6 py-4">{t("adminExtra.id")}</TableHead>
                <TableHead className="px-6 py-4">{t("adminExtra.categoryName")}</TableHead>
                <TableHead className="px-6 py-4">{t("adminExtra.itemCount")}</TableHead>
                <TableHead className="px-6 py-4 text-right">{t("admin.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-gray-100">
              {categories.map((cat) => (
                <TableRow key={cat.id} className="hover:bg-gray-50">
                  <TableCell className="px-6 py-4 text-gray-500">#{cat.id}</TableCell>
                  <TableCell className="px-6 py-4 font-bold text-primary">{cat.name}</TableCell>
                  <TableCell className="px-6 py-4 font-semibold text-gray-600">{cat.item_count}</TableCell>
                  <TableCell className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="minimal"
                        size="icon"
                        className="size-8 text-gray-400 hover:text-primary"
                        onClick={() => setModal({ mode: "edit", category: cat })}
                        aria-label={`${t("adminExtra.editCategory")}: ${cat.name}`}
                      >
                        <SquarePen className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="minimal"
                        size="icon"
                        className="size-8 text-gray-400 hover:text-red-600"
                        onClick={() => setModal({ mode: "delete", category: cat })}
                        aria-label={`${t("adminExtra.deleteCategory")}: ${cat.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {categories.length === 0 && (
                <TableRow>
                  <TableCell colSpan="4" className="px-6 py-8 text-center text-gray-500">
                    {t("adminExtra.noCategoriesFound")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          </div>
        </div>
      )}

      {/* ADD / EDIT */}
      {(modal?.mode === "add" || modal?.mode === "edit") && (
        <Dialog open onOpenChange={(open) => !open && setModal(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {modal.mode === "add" ? t("adminExtra.addCategory") : t("adminExtra.editCategory")}
              </DialogTitle>
            </DialogHeader>
            <CategoryForm
              initialName={modal.mode === "edit" ? modal.category.name : ""}
              submitLabel={modal.mode === "add" ? t("adminExtra.createCategory") : t("adminExtra.saveChanges")}
              onSubmit={modal.mode === "add" ? handleCreate : handleUpdate}
              onCancel={() => setModal(null)}
            />
          </DialogContent>
        </Dialog>
      )}

      {/* DELETE CONFIRMATION */}
      <ConfirmDialog
        open={modal?.mode === "delete"}
        onOpenChange={(open) => !open && setModal(null)}
        title={t("adminExtra.deleteCategory")}
        description={
          modal?.mode === "delete"
            ? `${t("adminExtra.deleteCategoryConfirm")} "${modal.category.name}"?`
            : ""
        }
        confirmLabel={t("common.delete")}
        destructive
        loading={isDeleting}
        onConfirm={handleDelete}
      >
        {modal?.mode === "delete" && modal.category.item_count > 0 && (
          <Alert variant="warning">
            <AlertDescription>
              {t("adminExtra.deleteCategoryWarning").replace("{count}", modal.category.item_count)}
            </AlertDescription>
          </Alert>
        )}
      </ConfirmDialog>
    </div>
  );
}
