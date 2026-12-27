export default function Spinner({ text }) {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center gap-4 bg-white">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#3482AE] border-t-transparent" />
      {text ? <p className="text-sm text-gray-500">{text}</p> : null}
    </div>
  );
}
