import React from 'react'
interface ButtonProps {
  color: string;
  bgColor: string;
  text: string;
  size?: string; 
  borderRadius: string;
}
const Button = ({ color, bgColor, text, size, borderRadius }: ButtonProps) => {
  return (
    <button
     type="button"
     style={{ color, backgroundColor: bgColor, borderRadius }}
     className={`text-${size} p-3 hover:drop-shadow-xl`}
     >
     {text}
    </button>
  )
}

export default Button

