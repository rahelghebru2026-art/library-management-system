import { useState } from 'react';

function SpaceBookingPage() {
  const [formData, setFormData] = useState({
    space: '',
    date: '',
    startTime: '',
    endTime: '',
  });

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));

    setError('');
    setSuccess('');
  }

  function handleSubmit(event) {
    event.preventDefault();

    setError('');
    setSuccess('');

    // Check that the end time is later than the start time.
    if (formData.endTime <= formData.startTime) {
      setError('End time must be later than start time.');
      return;
    }

    // Check that the booking date is not in the past.
    const today = new Date();
    const selectedDate = new Date(`${formData.date}T00:00:00`);

    today.setHours(0, 0, 0, 0);

    if (selectedDate < today) {
      setError('Please select today or a future date.');
      return;
    }

    // Display confirmation.
    setSuccess(
      `Your booking request for ${formData.space} has been recorded in this session.`,
    );

    console.log('Booking details:', formData);
  }

  return (
    <main className="auth-container">
      <section className="auth-card booking-card">
        <h1>Book a Library Space</h1>

        <p>Select a space and choose your preferred booking time.</p>

        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}

        {success && (
          <p className="success-message" role="status">
            {success}
          </p>
        )}

        <form onSubmit={handleSubmit}>
          {/* Space selection */}
          <div className="form-group">
            <label htmlFor="space">Select Space</label>

            <select
              id="space"
              name="space"
              value={formData.space}
              onChange={handleChange}
              required
            >
              <option value="">Choose a space</option>
              <option value="Library Hall">Library Hall</option>
              <option value="Study Room 1">Study Room 1</option>
              <option value="Study Room 2">Study Room 2</option>
            </select>
          </div>

          {/* Booking date */}
          <div className="form-group">
            <label htmlFor="date">Booking Date</label>

            <input
              id="date"
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              min={new Date().toLocaleDateString('en-CA')}
              required
            />
          </div>

          {/* Start time */}
          <div className="form-group">
            <label htmlFor="startTime">Start Time</label>

            <input
              id="startTime"
              type="time"
              name="startTime"
              value={formData.startTime}
              onChange={handleChange}
              required
            />
          </div>

          {/* End time */}
          <div className="form-group">
            <label htmlFor="endTime">End Time</label>

            <input
              id="endTime"
              type="time"
              name="endTime"
              value={formData.endTime}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit">
            Submit Booking Request
          </button>
        </form>
      </section>
    </main>
  );
}

export default SpaceBookingPage;