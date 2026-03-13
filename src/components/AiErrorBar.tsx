import styles from './AiErrorBar.module.css'

export function AiErrorBar({ message }: { message: string }) {
  return (
    <p className={styles.root} role="alert">
      {message}
    </p>
  )
}
