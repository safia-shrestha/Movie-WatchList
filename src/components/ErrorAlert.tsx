interface ErrorAlertProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorAlert({ message, onRetry }: ErrorAlertProps) {
  return (
    <div className="state-box error-alert" role="alert">
      <p>
        <strong>Something went wrong:</strong> {message}
      </p>
      {onRetry && (
        <button type="button" className="btn-secondary" onClick={onRetry}>
          Try Again
        </button>
      )}
    </div>
  );
}