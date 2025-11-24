type ErrorProps = {
  message: string;
};

const Error = ({ message }: ErrorProps) => {
  return (
    <div className="alert alert-dismissible alert-danger">
      <button
        type="button"
        className="btn-close"
        data-bs-dismiss="alert"
      ></button>
      <strong>Attention!</strong>{" "}
      <a href="#" className="alert-link">
        {message}
      </a>
    </div>
  );
};

export default Error;

