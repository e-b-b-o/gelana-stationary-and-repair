import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

function AddressForm({ initialData = null, onSubmit, onCancel, isSubmitting }) {
  const [formData, setFormData] = useState({
    title: initialData?.title || "Home",
    country: initialData?.country || "",
    city: initialData?.city || "",
    address: initialData?.address || "",
    postalCode: initialData?.postalCode || "",
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!formData.country || !formData.city || !formData.address) {
      setError("Please fill out all required fields (Country, City, Address).");
      return;
    }

    onSubmit(formData);
  };

  return (
    <div className="bg-gray-50 p-5 sm:p-6 rounded-xl border border-gray-200 mt-4 mb-6">
      <h4 className="text-lg font-bold text-primary mb-4">
        {initialData ? "Edit Address" : "Add New Address"}
      </h4>
      {error && (
        <Alert variant="destructive" className="mb-4">
          {error}
        </Alert>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Title (e.g. Home, Office)" htmlFor="address-title">
            <Input
              id="address-title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Home"
            />
          </Field>
          <Field label="Postal Code" htmlFor="address-postal-code">
            <Input
              id="address-postal-code"
              name="postalCode"
              value={formData.postalCode}
              onChange={handleChange}
              placeholder="et-123245"
            />
          </Field>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Country" htmlFor="address-country">
            <Input
              id="address-country"
              name="country"
              value={formData.country}
              onChange={handleChange}
              placeholder="Ethiopia"
            />
          </Field>
          <Field label="City" htmlFor="address-city">
            <Input
              id="address-city"
              name="city"
              value={formData.city}
              onChange={handleChange}
              placeholder="Addis Ababa"
            />
          </Field>
        </div>
        <Field label="Street Address" htmlFor="address-street">
          <Input
            id="address-street"
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="123 Main Street, Apt 4B"
          />
        </Field>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Address"}
          </Button>
          <Button
            variant="outline"
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}

export default AddressForm;
