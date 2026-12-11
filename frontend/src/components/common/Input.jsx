import { forwardRef } from "react";

const Input = forwardRef(
  ({ label, type = "text", placeholder, className = "", wrapperClassName = "mb-4", ...rest }, ref) => {
    return (
      <div className={wrapperClassName}>
        {label && (
          <label
            htmlFor={rest.id || rest.name}
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          type={type}
          placeholder={placeholder}
          className={`w-full px-3.5 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white text-gray-900 ${className}`}
          {...rest}
        />
      </div>
    );
  },
);

Input.displayName = "Input";
export default Input;
