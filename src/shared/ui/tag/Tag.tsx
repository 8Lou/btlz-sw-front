import React from 'react';
import styles from './tag.module.scss';

interface TagProps {
  label: string;
  className?: string;
}

export default function Tag({ label, className = '' }: TagProps) {
  return (
    <div className={`${styles.tag} ${className}`}>
      <span>{label}</span>
    </div>
  );
}

