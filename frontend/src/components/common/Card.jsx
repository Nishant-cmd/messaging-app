const Card = ({ children, className = "", ...rest }) => (
  <div
    className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 ${className}`}
    {...rest}
  >
    {children}
  </div>
);

export default Card;
