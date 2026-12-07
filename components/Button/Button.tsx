import React from 'react'
interface ButtonProps {
  color: string;
  bgColor?: string;
  text?: string;
  size?: string;
  borderRadius: string;
  icon?: React.ReactNode;
  bgHoverColor?: string;
  width?: string;
}
const Button = ({ color, bgColor, text, size, borderRadius, icon, bgHoverColor, width }: ButtonProps) => {
  return (
    <button
     type="button"
     style={{ color, backgroundColor: bgColor, borderRadius }}
     className={`text-${size} p-3 hover:drop-shadow-xl`}
     >
     {icon && <span className="mr-2">{icon}</span>}
     {text}
    </button>
  )
}

export default Button

