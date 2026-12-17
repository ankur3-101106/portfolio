import React from 'react';
import SearchPage from '@theme-original/SearchPage';
import styles from './styles.module.css';

export default function SearchPageWrapper(props) {
  return <div className={styles.page}><SearchPage {...props} /></div>;
}
