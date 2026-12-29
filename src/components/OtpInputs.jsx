import React, { useEffect, useRef } from 'react';

export const OTP_LENGTH = 6;

export default function OtpInputs({
  digits,
  setDigits,
  disabled = false,
  onComplete,
  autoFocus = true,
  label = '6-digit verification code',
}) {
  const inputRefs = useRef([]);

  useEffect(() => {
    if (autoFocus) inputRefs.current[0]?.focus();
  }, [autoFocus]);

  const updateAt = (index, val) => {
    const clean = val.replace(/\D/g, '');
    if (!clean && val !== '') return;

    const next = [...digits];
    if (!clean) {
      next[index] = '';
      setDigits(next);
      return;
    }

    // Overwrite already-filled single input cleanly
    if (digits[index] && clean.length === 2 && clean.startsWith(digits[index])) {
      next[index] = clean[1];
      setDigits(next);
      if (index < OTP_LENGTH - 1) inputRefs.current[index + 1]?.focus();
      const joined = next.join('');
      if (joined.length === OTP_LENGTH && typeof onComplete === 'function') {
        onComplete(joined);
      }
      return;
    }

    const chars = clean.slice(0, OTP_LENGTH - index).split('');
    chars.forEach((ch, offset) => {
      next[index + offset] = ch;
    });
    setDigits(next);

    const focusIdx = Math.min(index + chars.length, OTP_LENGTH - 1);
    inputRefs.current[focusIdx]?.focus();

    const joined = next.join('');
    if (joined.length === OTP_LENGTH && typeof onComplete === 'function') {
      onComplete(joined);
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        e.preventDefault();
        const next = [...digits];
        next[index - 1] = '';
        setDigits(next);
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = (e.clipboardData?.getData('text') || '')
      .replace(/\D/g, '')
      .slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = Array(OTP_LENGTH).fill('');
    pasted.split('').forEach((ch, i) => {
      next[i] = ch;
    });
    setDigits(next);
    const focusIdx = Math.min(pasted.length, OTP_LENGTH) - 1;
    inputRefs.current[Math.max(0, focusIdx)]?.focus();
    if (pasted.length === OTP_LENGTH && typeof onComplete === 'function') {
      onComplete(pasted);
    }
  };

  return (
    <div className="grid grid-cols-6 gap-2 sm:gap-2.5" role="group" aria-label={label}>
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            inputRefs.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={OTP_LENGTH}
          disabled={disabled}
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          aria-label={`Digit ${index + 1} of ${OTP_LENGTH}`}
          value={digit}
          onChange={(e) => updateAt(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={handlePaste}
          className="h-12 sm:h-13 w-full rounded-xl border border-[#E4E6E1] bg-white text-center text-lg sm:text-xl font-bold text-[#0B2E33] focus:outline-none focus:ring-2 focus:ring-[#42AF90] focus:border-[#42AF90] disabled:opacity-60 transition-shadow"
        />
      ))}
    </div>
  );
}
