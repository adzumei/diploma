import type { ReactNode } from 'react';
import Header from '../Header/Header';
import './Layout.css';

interface Props {
    children: ReactNode;
}

const Layout = ({ children }: Props) => {
    return (
        <div className="layout">
            <Header />
            <main className="layout__main">
                <div className="layout__container">{children}</div>
            </main>
        </div>
    );
};

export default Layout;