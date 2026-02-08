import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

export const useCreateStripeAccount = () => {
  const mutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/stripe/create-account", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Failed to create Stripe account");
      }

      const data = await response.json();
      return data;
    },
    onSuccess: (data) => {
      // Redirect to Stripe onboarding
      window.location.href = data.url;
    },
    onError: () => {
      toast.error("Failed to connect bank account");
    },
  });

  return mutation;
};