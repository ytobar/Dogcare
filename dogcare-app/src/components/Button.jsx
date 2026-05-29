import React from 'react'

const Button = ({ children, onClick, variant = 'primary', type = 'button', style = {} }) => {
  const baseStyle = {
    padding: '12px 24px',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '500',
    cursor: 'pointer',
    border: 'none',
    transition: 'all 0.3s ease',
    display: 'inline-block',
    textAlign: 'center',
  }

  const variants = {
    primary: {
      backgroundColor: 'var(--naranja-principal, #EC5B13)',
      color: '#FFFFFF',
    },
    secondary: {
      backgroundColor: 'transparent',
      color: 'var(--naranja-principal, #EC5B13)',
      border: '1px solid var(--naranja-principal, #EC5B13)',
    }
  }

  return (
    <button
      type={type}
      onClick={onClick}
      style={{ ...baseStyle, ...variants[variant], ...style }}
    >
      {children}
    </button>
  )
}

export default Button