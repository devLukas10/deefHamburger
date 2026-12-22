export function hasDeliveryAddress(address: string) {
  const normalizedAddress = address.trim().toLowerCase();
  const addressParts = normalizedAddress.split(" · ");
  const destination =
    addressParts.length > 1 ? addressParts.slice(1).join(" · ") : addressParts[0];
  return (
    destination.length > 0 &&
    destination !== "casa" &&
    !destination.includes("endereço não informado") &&
    !destination.startsWith("localização ")
  );
}
