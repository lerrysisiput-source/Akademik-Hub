interface ActionNoticeProps {
  error?: string;
  success?: string;
}

export function ActionNotice({ error, success }: ActionNoticeProps) {
  if (!error && !success) return null;

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
      >
        {error}
      </div>
    );
  }

  return (
    <div
      role="status"
      className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
    >
      {success}
    </div>
  );
}
