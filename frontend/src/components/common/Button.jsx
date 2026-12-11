const Button = ({
  type = "button",
  children,
  className = "",
  disabled,
  size = "default",
  variant = "primary",
  loading,
  ...rest
}) => {
  const base =
    "inline-flex items-center justify-center rounded-lg font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer";

  const variants = {
    primary:
      "text-white bg-primary-500 hover:bg-primary-600 focus:ring-primary-500",
    secondary:
      "text-gray-700 bg-gray-100 hover:bg-gray-200 border border-gray-200 focus:ring-gray-300",
    danger:
      "text-white bg-red-600 hover:bg-red-700 focus:ring-red-500",
    ghost:
      "text-gray-600 bg-transparent hover:bg-gray-100 focus:ring-gray-300",
  };

  const sizes = {
    default: "px-5 py-2 text-sm",
    small: "px-3 py-1.5 text-xs",
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.default} ${className}`}
      {...rest}
    >
      {loading ? (
        <span className="flex items-center gap-2">
          <svg
            className="animate-spin h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
          {children}
        </span>
      ) : (
        children
      )}
    </button>
  );
};

export default Button;
