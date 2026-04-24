import './PageTitle.css';

interface Props {
    title: string;
    subtitle?: string;
}

const PageTitle = ({ title, subtitle }: Props) => {
    return (
        <div className="page-title">
            <h1 className="page-title__heading">{title}</h1>
            {subtitle && <p className="page-title__subtitle">{subtitle}</p>}
        </div>
    );
};

export default PageTitle;