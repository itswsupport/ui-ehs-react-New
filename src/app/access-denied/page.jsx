import MessageScreen from "@/components/ui/common/MessageScreen";

export default function AccessDenied() {
  return (
    <MessageScreen
      title="Access Denied"
      message="You do not have access to the EHS Work Permit system. Please contact the administrator."
    />
  );
}
