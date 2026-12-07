function FormField({
  id,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
  minLength,
}) {
  return (
    <label htmlFor={id} className="block text-sm font-semibold">
      {label}
      <input
        id={id}
        name={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        minLength={minLength}
        required
        className="mt-2 w-full rounded-lg border border-zinc-600 bg-transparent px-4 py-3 font-normal outline-none transition focus:border-blue-500"
      />
    </label>
  );
}

export default FormField;
