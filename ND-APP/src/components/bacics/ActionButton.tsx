import React from 'react';

type FloatingActionProps = {
  onClick: () => void;
  iconClass?: string;
  className?: string;
};

const FloatingActionButton: React.FC<FloatingActionProps> = ({
  onClick,
  iconClass = "bi bi-plus",
  className
}) => {
  return (
    <button
      className={`fab btn btn-primary rounded-circle shadow ${className}`}
      onClick={onClick}
    >
      <i className={iconClass}></i>
    </button>
  );
};

export default FloatingActionButton;
