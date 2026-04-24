import './Button.css';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: ReactNode;
    variant?: 'primary' | 'secondary';
    fullWidth?: boolean;
}

const Button = ({
                    children,
                    variant = 'primary',
                    fullWidth = false,
                    className = '',
                    ...props
                }: Props) => {
    return (
        <button
            className={`button button--${variant} ${fullWidth ? 'button--full-width' : ''} ${className}`.trim()}
            {...props}
        >
            {children}
        </button>
    );
};

export default Button;