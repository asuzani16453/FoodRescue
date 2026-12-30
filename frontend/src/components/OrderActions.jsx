import { useState } from 'react';

function OrderActions({ actions, saving, onChangeStatus }) {
  const [selectedAction, setSelectedAction] = useState(null);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');

  function handleActionClick(action) {
    if (action.needsForm) {
      setSelectedAction(action);
      setReason('');
      setReasonError('');
    }else{
      onChangeStatus(action.status, '');
    }
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (selectedAction.reasonRequired && reason.trim() === '') {
      setReasonError('Please write a reason.');
      return;
    }

    onChangeStatus(selectedAction.status, reason.trim());
  }

  if (actions.length === 0) {
    return <p>There are no actions available for this order right now.</p>;
  }

  if (selectedAction) {
    return (
      <form className="order-reason-form" onSubmit={handleSubmit}>
        <label htmlFor="reason">
          Reason {selectedAction.reasonRequired ? '(required)' : '(optional)'}
        </label>

        <textarea
          id="reason"
          rows="3"
          value={reason}
          onChange={event => setReason(event.target.value)}
        />

        {reasonError && <p role="alert">{reasonError}</p>}

        <div className="order-buttons">
          <button type="submit" className="primary-button" disabled={saving}>
            {saving ? 'Saving...' : selectedAction.label}
          </button>

          <button
            type="button"
            className="secondary-button"
            disabled={saving}
            onClick={() => setSelectedAction(null)}
          >
            Go back
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="order-buttons">
      {actions.map(action => (
        <button
          key={action.status}
          type="button"
          className={action.needsForm ? 'secondary-button' : 'primary-button'}
          disabled={saving}
          onClick={() => handleActionClick(action)}
        >
          {action.label}
        </button>
      ))}
    </div>
  );
}
export default OrderActions;
