'use client';

import React from 'react';
import styles from './Textarea.module.scss';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: boolean;
}

const Textarea = ({ label, error, className, ...props }: TextareaProps) => {
  return (
    <div className={styles.container}>
      {label && <label className={styles.label}>{label}</label>}
      <textarea
        {...props}
        className={`${styles.textarea} ${error ? styles.textareaError : ''} ${className || ''}`}
      />
    </div>
  );
};

export { Textarea };
export default Textarea;
