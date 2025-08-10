import { useSignOut } from "@/api/auth";
import { StackHeaderV2 } from "@/components/stack-header-v2";
import { router } from "expo-router";
import { Alert, Text, TouchableOpacity, View } from "react-native";

const Page = () => {
  const { mutate, isPending } = useSignOut();

  return (
    <View className="flex-1 bg-white p-5">
      <StackHeaderV2 title="Settings" />
      <TouchableOpacity
        className="p-3 border-y border-neutral-300"
        disabled={isPending}
        onPress={() => {
          mutate(undefined, {
            onSuccess: () => {
              // Navigation will be handled automatically by the auth state change
              // in the AuthProvider, but we can add a small delay to ensure it happens
              setTimeout(() => {
                router.replace("/sign-in");
              }, 100);
            },
            onError: (error) => {
              Alert.alert(
                "Logout Failed",
                error.message || "Unable to log out. Please try again.",
                [{ text: "OK" }]
              );
            },
          });
        }}
      >
        <Text className="text-base text-center font-poppins-regular">
          {isPending ? "Logging Out..." : "Log Out"}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default Page;
