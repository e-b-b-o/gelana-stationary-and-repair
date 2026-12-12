import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Info } from "lucide-react";
import { useLanguage } from "../../../i18n/LanguageContext";

export default function AdminSettings() {
  const { t } = useLanguage();

  return (
    <div className="space-y-6 animate-fade-in-up max-w-3xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary">
          {t("admin.settings")}
        </h1>
        <p className="text-sm text-muted-foreground">
          {t("adminExtra.manageStore")}
        </p>
      </div>

      <Alert variant="info">
        <Info />
        <AlertDescription>{t("adminExtra.settingsPreview")}</AlertDescription>
      </Alert>

      <Card>
        <CardHeader className="border-b border-border">
          <CardTitle className="text-lg">{t("adminExtra.storeInfo")}</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label={t("adminExtra.storeName")} htmlFor="settings-store-name">
              <Input
                id="settings-store-name"
                type="text"
                defaultValue="Gelana Stationary"
              />
            </Field>
            <Field
              label={t("adminExtra.contactEmail")}
              htmlFor="settings-contact-email"
            >
              <Input
                id="settings-contact-email"
                type="email"
                defaultValue="admin@gelana.com"
              />
            </Field>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b border-border">
          <CardTitle className="text-lg">
            {t("adminExtra.notifications")}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6 space-y-3.5">
          <label className="flex items-center gap-3 cursor-pointer">
            <Checkbox defaultChecked />
            <span className="text-sm text-foreground font-medium">
              {t("adminExtra.emailNewOrder")}
            </span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <Checkbox defaultChecked />
            <span className="text-sm text-foreground font-medium">
              {t("adminExtra.emailOutOfStock")}
            </span>
          </label>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button disabled>{t("adminExtra.saveChanges")}</Button>
      </div>
    </div>
  );
}
