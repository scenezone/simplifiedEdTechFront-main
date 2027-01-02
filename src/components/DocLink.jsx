import { useState } from 'react';
import { openPrivateFile } from '../api/client';
import { isPrivateFile, mediaUrl } from '../utils/mediaUrl';
import { errorMessage } from '../utils/errors';
import './DocLink.css';

/** Link to a stored file. Identity and qualification files need sign-in, so those are fetched first, then opened. */
export default function DocLink({ url, className = '', children }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!isPrivateFile(url)) {
    return (
      <a className={className} href={mediaUrl(url)} target="_blank" rel="noreferrer">
        {children}
      </a>
    );
  }

  const open = async () => {
    setError('');
    setBusy(true);
    try {
      await openPrivateFile(url);
    } catch (err) {
      setError(errorMessage(err, 'Could not open this file'));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <button type="button" className={`doc-link ${className}`} onClick={open} disabled={busy}>
        {children}
      </button>
      {error ? (
        <span className="erp-text-danger text-erp-xs" role="alert">
          {error}
        </span>
      ) : null}
    </>
  );
}
