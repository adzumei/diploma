import './Card.css';
import type { ReactNode } from 'react';

interface Props {
    children: ReactNode;
    className?: string;
}

const Card = ({ children, className = '' }: Props) => {
    return <div className={`card ${className}`.trim()}>{children}</div>;
};

export default Card;