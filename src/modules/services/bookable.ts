import { SERVICES } from "@/config/site";

/** Names of the services that can be booked (the ones without their own page link, such as Accessories). */
export const bookableServices = (): string[] => SERVICES.filter((s) => !s.link).map((s) => s.name);
