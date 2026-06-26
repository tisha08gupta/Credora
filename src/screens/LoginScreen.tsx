  const handleSendLoginOTP = async () => {
    setError('');
    
    if (!username) {
      setError('Please enter your email address');
      return;
    }

    try {
      // Call backend API to send OTP
      const response = await fetch('http://localhost:5000/api/auth/otp/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: username,
          phone: '', // Phone number will be retrieved from user record in backend
        }),
      });
      
      const result = await response.json();
      
      if (response.ok) {
        setOtpSent(true);
        alert(`🔐 Login OTP Sent!

OTP sent to:
📧 ${username}

Check your email and phone for the OTP codes.`);
      } else {
        setError(result.message || 'Failed to send OTP. Please try again.');
      }
    } catch (err) {
      setError('Failed to send OTP. Please try again.');
    }
  };