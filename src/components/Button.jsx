function Button({ children, type = "button", onClick, className = "" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`bg-blue-500 text-center rounded-full font-bold transition hover:scale-[1.02] hover:bg-blue-400 ${className}`}
    >
      {children}
    </button>
  );
}
export default Button;
