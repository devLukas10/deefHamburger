import type { Customer } from "@/models/customer";
import { useProfileStore } from "@/store/profileStore";

export function syncCustomerProfile(customer: Customer) {
  const profile = useProfileStore.getState();
  profile.updateProfile({
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
  });
  profile.updateAddress(customer.address);
  profile.updatePaymentSummary(customer.paymentSummary);
}
