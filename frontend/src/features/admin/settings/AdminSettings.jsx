import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Info } from "lucide-react";

export default function AdminSettings() {
  return (
    <div className="space-y-6 animate-fade-in-up max-w-3xl">
      <div>
        <h1 className="text-2xl font-extrabold text-primary">Settings</h1>
        <p className="text-muted-foreground">Manage your store preferences.</p>
      </div>

      <Alert variant="info">
        <Info />
        <AlertDescription>
          Preview — these settings are not persisted yet.
        </AlertDescription>
      </Alert>

      {/* STORE INFO */}
      <Card>
        <CardHeader className="border-b border-gray-100">
          <CardTitle className="text-lg">Store Information</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Store Name" htmlFor="settings-store-name">
              <Input
                id="settings-store-name"
                type="text"
                defaultValue="Gelana Stationary"
              />
            </Field>
            <Field label="Contact Email" htmlFor="settings-contact-email">
              <Input
                id="settings-contact-email"
                type="email"
                defaultValue="admin@gelana.com"
              />
            </Field>
          </div>
        </CardContent>
      </Card>

      {/* NOTIFICATIONS */}
      <Card>
        <CardHeader className="border-b border-gray-100">
          <CardTitle className="text-lg">Notifications</CardTitle>
        </CardHeader>
        <CardContent className="pt-6 space-y-3">
          <label className="flex items-center gap-3">
            <Checkbox defaultChecked />
            <span className="text-sm text-gray-700 font-medium">
              Email me when a new order is placed
            </span>
          </label>
          <label className="flex items-center gap-3">
            <Checkbox defaultChecked />
            <span className="text-sm text-gray-700 font-medium">
              Email me when a product is out of stock
            </span>
          </label>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button disabled>Save Changes</Button>
      </div>
    </div>
  );
}
