// Uppercase brand-blue form label with optional required asterisk.
export default function Label({ children, required = false, htmlFor, className = "" }) {
  return (
    <label htmlFor={htmlFor} className={`mb-1 block text-xs font-semibold uppercase text-[#3482AE] ${className}`}>
      {children}
      {required ? <span className="ml-0.5 text-[#dc3545]">*</span> : null}
    </label>
  );
}
