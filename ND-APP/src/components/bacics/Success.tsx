type ErrorProps = {
  message: string;
};

const Success = ({ message }: ErrorProps) => {
  return (
    <div className="alert alert-dismissible alert-success">
      <button
        type="button"
        className="btn-close"
        data-bs-dismiss="alert"
      ></button>
      <strong>Parfait!</strong>{" "}
      <a href="#" className="alert-link">
        {message}
      </a>
      .
    </div>
  );
};

export default Success;
