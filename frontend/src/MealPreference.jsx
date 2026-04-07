import { useState } from 'react';

function MealPreference({ user }) {
  const [mealType, setMealType] = useState('breakfast');
  const [optedIn, setOptedIn] = useState(true);
  const [message, setMessage] = useState('');

  const submitPreference = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];

      const res = await fetch('http://127.0.0.1:8000/submit-preference', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: user.user_id,
          meal_type: mealType,
          opted_in: optedIn,
          meal_date: today,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage('Preference submitted successfully');
      } else {
        setMessage(data.detail || 'Error submitting preference');
      }
    } catch (error) {
      console.error(error);
      setMessage('Server error');
    }
  };

  return (
    <div>
      <h2>Submit Meal Preference</h2>

      <label>Select Meal</label>
      <br />

      <select onChange={(e) => setMealType(e.target.value)}>
        <option value="breakfast">Breakfast</option>
        <option value="lunch">Lunch</option>
        <option value="dinner">Dinner</option>
      </select>

      <br />
      <br />

      <label>Will you eat?</label>
      <br />

      <select onChange={(e) => setOptedIn(e.target.value === 'true')}>
        <option value="true">Yes</option>
        <option value="false">No</option>
      </select>

      <br />
      <br />

      <button onClick={submitPreference}>Submit</button>

      <p>{message}</p>
    </div>
  );
}

export default MealPreference;
